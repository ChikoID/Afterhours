import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
const { queryMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
}));

// Database mock.
vi.mock("../src/config/database.js", () => ({
  pool: {
    query: queryMock,
  },
}));

// Environment khusus testing.
vi.mock("../src/config/env.js", () => ({
  env: {
    NODE_ENV: "test",
    PORT: 3000,
    CLIENT_ORIGIN: "http://localhost:5173",
  },
}));

import app from "../src/app.js";

beforeEach(() => {
  queryMock.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Health API", () => {
  it("mengembalikan status server yang sehat", async () => {
    queryMock.mockResolvedValue([[{ result: 1 }], []]);
    const response = await request(app).get("/api/health").expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.database).toBe("connected");
  });

  it("mengembalikan 503 ketika database gagal", async () => {
    const error = new Error("Database unavailable");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    queryMock.mockRejectedValue(error);

    const response = await request(app).get("/api/health").expect(503);

    expect(response.body.code).toBe("DATABASE_UNAVAILABLE");
    expect(errorSpy).toHaveBeenCalledWith("Health check failed:", error);
  });
});

describe("Emotion API", () => {
  it("menghasilkan warna yang benar", async () => {
    const response = await request(app)
      .post("/api/matrix/emotion")
      .send({
        emotion: [0.8, 0.6, 0.4, 0.2],
      })
      .expect(200);

    expect(response.body.data.hex).toBe("#917EC0");
    expect(response.body.data.rgb).toEqual([145, 126, 192]);
  });

  it("menolak vektor emosi tidak valid", async () => {
    const response = await request(app)
      .post("/api/matrix/emotion")
      .send({
        emotion: [2, 0, 0, 0],
      })
      .expect(400);

    expect(response.body.code).toBe("INVALID_EMOTION_VECTOR");
  });

  it("menghasilkan warna netral", async () => {
    const response = await request(app)
      .post("/api/matrix/emotion")
      .send({
        emotion: [0, 0, 0, 0],
      })
      .expect(200);

    expect(response.body.data.isNeutral).toBe(true);
    expect(response.body.data.hex).toBe("#F4D5A0");
  });
});

describe("Transformation API", () => {
  it("menghasilkan determinan dan luas yang benar", async () => {
    const response = await request(app)
      .post("/api/matrix/transformation")
      .send({
        params: {
          scaleX: 2,
          scaleY: 1.5,
          rotationDegrees: 0,
          shearX: 0.5,
        },
      })
      .expect(200);

    expect(response.body.data.determinant).toBeCloseTo(3);
    expect(response.body.data.transformedArea).toBeCloseTo(10500);
  });

  it("menolak parameter di luar batas", async () => {
    const response = await request(app)
      .post("/api/matrix/transformation")
      .send({
        params: {
          scaleX: 10,
          scaleY: 1,
          rotationDegrees: 0,
          shearX: 0,
        },
      })
      .expect(400);

    expect(response.body.code).toBe("INVALID_TRANSFORMATION");
  });
});

describe("Similarity API", () => {
  it("menghasilkan similarity pada vektor proporsional", async () => {
    const response = await request(app)
      .post("/api/matrix/similarity")
      .send({
        reference: [0.8, 0.6, 0.4, 0.2],
        candidate: [0.4, 0.3, 0.2, 0.1],
      })
      .expect(200);

    expect(response.body.data.similarity).toBeCloseTo(1);
  });

  it("menghasilkan null pada vektor nol", async () => {
    const response = await request(app)
      .post("/api/matrix/similarity")
      .send({
        reference: [0, 0, 0, 0],
        candidate: [1, 0, 0, 0],
      })
      .expect(200);

    expect(response.body.data.similarity).toBeNull();
  });

  it("menolak vektor yang tidak valid", async () => {
    await request(app)
      .post("/api/matrix/similarity")
      .send({
        reference: [1, 0],
        candidate: [1, 0, 0, 0],
      })
      .expect(400);
  });
});

describe("Discovery API", () => {
  it("mengurutkan kandidat dan menjaga response publik", async () => {
    queryMock.mockResolvedValue([
      [
        {
          id: 1,
          title: "Cerita A",
          preview: "Cerita fiktif A",
          sadness: 0,
          anxiety: 1,
          hope: 0,
          calmness: 0,
        },
        {
          id: 2,
          user_id: 99,
          title: "Cerita B",
          preview: "Cerita fiktif B",
          sadness: 1,
          anxiety: 0,
          hope: 0,
          calmness: 0,
        },
        {
          id: 3,
          title: "Cerita C",
          preview: "Cerita fiktif C",
          sadness: 0,
          anxiety: 0,
          hope: 0,
          calmness: 0,
        },
      ],
      [],
    ]);

    const response = await request(app)
      .post("/api/discovery/stories")
      .send({
        emotion: [1, 0, 0, 0],
      })
      .expect(200);

    const items = response.body.data.items;

    expect(items.map((item: { id: number }) => item.id)).toEqual([2, 1]);
    expect(items[0].similarity).toBeCloseTo(1);
    expect(items[0]).not.toHaveProperty("user_id");
    expect(items[0]).not.toHaveProperty("emotion");
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringMatching(/WHERE\s+s\.visibility\s*=\s*'public'/i),
    );
  });

  it("tidak mengakses database pada referensi nol", async () => {
    const response = await request(app)
      .post("/api/discovery/stories")
      .send({
        emotion: [0, 0, 0, 0],
      })
      .expect(200);

    expect(response.body.data.reason).toBe("ZERO_VECTOR");
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("menangani database tanpa kandidat", async () => {
    queryMock.mockResolvedValue([[], []]);

    const response = await request(app)
      .post("/api/discovery/stories")
      .send({
        emotion: [1, 0, 0, 0],
      })
      .expect(200);

    expect(response.body.data.items).toEqual([]);
    expect(response.body.data.reason).toBe("NO_CANDIDATES");
  });

  it("tidak mencatat detail SQL yang mengandung isi cerita", async () => {
    const storyContent = "private story text that must not be logged";
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    queryMock.mockRejectedValue(
      new Error(`Database error near '${storyContent}'`),
    );

    const response = await request(app)
      .post("/api/discovery/stories")
      .send({
        emotion: [1, 0, 0, 0],
      })
      .expect(500);

    expect(errorSpy).toHaveBeenCalled();
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain(storyContent);
    expect(response.text).not.toContain(storyContent);
  });

  it("menangani kandidat dengan vektor nol", async () => {
    queryMock.mockResolvedValue([
      [
        {
          id: 1,
          title: "Neutral",
          preview: "Contoh cerita",
          sadness: 0,
          anxiety: 0,
          hope: 0,
          calmness: 0,
        },
      ],
      [],
    ]);

    const response = await request(app)
      .post("/api/discovery/stories")
      .send({
        emotion: [1, 0, 0, 0],
      })
      .expect(200);

    expect(response.body.data.reason).toBe("NO_COMPARABLE_STORIES");
  });
});

describe("Error Handling", () => {
  it("mengembalikan 404 pada route yang tidak tersedia", async () => {
    const response = await request(app).get("/api/tidak-tersedia").expect(404);

    expect(response.body.code).toBe("ROUTE_NOT_FOUND");
  });

  it("menolak JSON yang tidak valid", async () => {
    const response = await request(app)
      .post("/api/matrix/emotion")
      .set("Content-Type", "application/json")
      .send("{invalid")
      .expect(400);

    expect(response.body.code).toBe("INVALID_JSON");
  });
});

describe("Matrix Dashboard API", () => {
  it("menyediakan enam modul matematika", async () => {
    const response = await request(app)
      .get("/api/matrix/modules")
      .expect(200);

    expect(response.body.success).toBe(true);

    expect(response.body.data).toHaveLength(6);

    expect(
      response.body.data.map(
        (module: { id: string }) => module.id,
      ),
    ).toEqual([
      "emotion",
      "transformation",
      "similarity",
      "state-transition",
      "perspective",
      "production",
    ]);

    expect(queryMock).not.toHaveBeenCalled();
  });

  it("mengembalikan normalized emotion dan raw RGB", async () => {
    const response = await request(app)
      .post("/api/matrix/emotion")
      .send({
        emotion: [0.8, 0.6, 0.4, 0.2],
      })
      .expect(200);

    const data = response.body.data;

    const expectedNormalized = [0.4, 0.3, 0.2, 0.1];

    const expectedRawRgb = [145.1, 126.1, 191.9];

    expectedNormalized.forEach((value, index) => {
      expect(data.normalized[index]).toBeCloseTo(value);
    });

    expectedRawRgb.forEach((value, index) => {
      expect(data.rawRgb[index]).toBeCloseTo(value);
    });

    expect(data.rgb).toEqual([145, 126, 192]);

    expect(data.hex).toBe("#917EC0");
  });

  it("menggunakan fallback warna untuk vektor nol", async () => {
    const response = await request(app)
      .post("/api/matrix/emotion")
      .send({
        emotion: [0, 0, 0, 0],
      })
      .expect(200);

    expect(response.body.data.rawRgb).toBeNull();

    expect(response.body.data.isNeutral).toBe(true);

    expect(response.body.data.rgb).toEqual([
      244, 213, 160,
    ]);
  });

  it("mempertahankan luas dengan matriks identitas", async () => {
    const response = await request(app)
      .post("/api/matrix/transformation")
      .send({
        params: {
          scaleX: 1,
          scaleY: 1,
          rotationDegrees: 0,
          shearX: 0,
        },
      })
      .expect(200);

    const data = response.body.data;

    expect(data.determinant).toBeCloseTo(1);

    expect(data.transformedArea).toBeCloseTo(
      data.originalArea,
    );

    expect(data.transformedPoints).toEqual(
      data.originalPoints,
    );
  });

  it("menghasilkan similarity nol pada vektor ortogonal", async () => {
    const response = await request(app)
      .post("/api/matrix/similarity")
      .send({
        reference: [1, 0, 0, 0],
        candidate: [0, 1, 0, 0],
      })
      .expect(200);

    expect(response.body.data.dotProduct).toBe(0);

    expect(response.body.data.similarity).toBeCloseTo(0);
  });
});

describe("State Transition Dashboard API", () => {
  const matrix = [
    [0.8, 0.2, 0.1],
    [0.1, 0.7, 0.2],
    [0.1, 0.1, 0.7],
  ];

  it("menghasilkan transisi keadaan yang benar", async () => {
    const response = await request(app)
      .post("/api/matrix/state-transition")
      .send({
        state: [0.6, 0.3, 0.1],
        matrix,
      })
      .expect(200);

    const data = response.body.data;

    expect(response.body.success).toBe(true);

    expect(data.nextState[0]).toBeCloseTo(0.55);
    expect(data.nextState[1]).toBeCloseTo(0.29);
    expect(data.nextState[2]).toBeCloseTo(0.16);

    expect(data.nextSum).toBeCloseTo(1);

    data.columnSums.forEach((sum: number) => {
      expect(sum).toBeCloseTo(1);
    });

    expect(queryMock).not.toHaveBeenCalled();
  });

  it("menolak state yang tidak ternormalisasi", async () => {
    const response = await request(app)
      .post("/api/matrix/state-transition")
      .send({
        state: [0.8, 0.8, 0.8],
        matrix,
      })
      .expect(400);

    expect(response.body.code).toBe("INVALID_STATE");
  });

  it("menolak matriks transisi yang tidak valid", async () => {
    const response = await request(app)
      .post("/api/matrix/state-transition")
      .send({
        state: [0.6, 0.3, 0.1],
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1],
        ],
      })
      .expect(400);

    expect(response.body.code).toBe("INVALID_MATRIX");
  });
});

describe("Perspective Dashboard API", () => {
  it("menghasilkan Gram Matrix untuk vektor identik", async () => {
    const response = await request(app)
      .post("/api/matrix/perspective")
      .send({
        reference: [1, 0, 0, 0],
        candidate: [1, 0, 0, 0],
      })
      .expect(200);

    expect(response.body.data.similarity).toBeCloseTo(1);

    expect(response.body.data.similarityMatrix).toEqual([
      [1, 1],
      [1, 1],
    ]);

    expect(queryMock).not.toHaveBeenCalled();
  });

  it("menghasilkan Gram Matrix untuk vektor ortogonal", async () => {
    const response = await request(app)
      .post("/api/matrix/perspective")
      .send({
        reference: [1, 0, 0, 0],
        candidate: [0, 1, 0, 0],
      })
      .expect(200);

    expect(response.body.data.similarity).toBeCloseTo(0);

    expect(response.body.data.similarityMatrix).toEqual([
      [1, 0],
      [0, 1],
    ]);
  });

  it("menolak perspective vector bernilai nol", async () => {
    const response = await request(app)
      .post("/api/matrix/perspective")
      .send({
        reference: [0, 0, 0, 0],
        candidate: [1, 0, 0, 0],
      })
      .expect(400);

    expect(response.body.code).toBe("INVALID_PERSPECTIVE");
  });
});

describe("API Security", () => {
  it("includes security headers", async () => {
    const response = await request(app)
      .get("/api/matrix/modules")
      .expect(200);

    expect(response.headers["x-content-type-options"])
      .toBe("nosniff");

    expect(response.headers["x-frame-options"])
      .toBe("DENY");

    expect(response.headers["referrer-policy"])
      .toBe("no-referrer");

    expect(response.headers["cache-control"])
      .toBe("no-store");

    expect(response.headers["x-powered-by"])
      .toBeUndefined();
  });

  it("rejects oversized request bodies", async () => {
    const response = await request(app)
      .post("/api/matrix/emotion")
      .send({
        emotion: [1, 0, 0, 0],
        content: "x".repeat(70 * 1024),
      })
      .expect(413);

    expect(response.body.code)
      .toBe("PAYLOAD_TOO_LARGE");

    expect(queryMock).not.toHaveBeenCalled();
  });
});
