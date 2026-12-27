import type {
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";

import { applyStateTransition } from "@afterhours/matrix";

import { pool } from "../config/database.js";

import {
  parseStoredNarrativeState,
  parseStoredTransitionMatrix,
} from "../services/state-transition.service.js";

import {
  StorySessionError,
  assertSessionRevision,
} from "../services/story-session.service.js";

type SessionStatus = "in_progress" | "completed";

const MAX_STEPS_PER_RUN = 100;

interface StoryRow extends RowDataPacket {
  id: number;
  slug: string;
  title: string;
  start_node_key: string;
  initial_state: unknown;
}

interface SessionRow extends RowDataPacket {
  id: number;
  user_id: number;
  story_id: number;
  current_node_key: string;
  narrative_state: unknown;
  status: SessionStatus;
  run_number: number;
  revision: number;
  step_count: number;
}

interface NodeRow extends RowDataPacket {
  node_key: string;
  title: string;
  narrative: string;
  is_ending: number;
}

interface ChoiceRow extends RowDataPacket {
  id: number;
  label: string;
}

interface TransitionChoiceRow extends ChoiceRow {
  to_node_key: string;
  to_node_title: string;
  transition_matrix: unknown;
  is_ending: number;
}

interface StepRow extends RowDataPacket {
  step_number: number;
  choice_id: number;
  choice_label: string;
  from_node_key: string;
  to_node_key: string;
  to_node_title: string;
  state_before: unknown;
  state_after: unknown;
  transition_matrix: unknown;
  is_ending: number;
}

async function withTransaction<T>(
  action: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await pool.getConnection();

  try {
    await connection.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");

    await connection.beginTransaction();

    const result = await action(connection);

    await connection.commit();

    return result;
  } catch (error) {
    await connection.rollback();

    throw error;
  } finally {
    connection.release();
  }
}

async function getPublishedStory(
  connection: PoolConnection,
  identifier: string | number,
  lock = false,
): Promise<StoryRow> {
  const field = typeof identifier === "number" ? "s.id" : "s.slug";

  const [rows] = await connection.execute<StoryRow[]>(
    `
        SELECT
          s.id,
          s.slug,
          s.title,
          s.start_node_key,
          s.initial_state
        FROM interactive_stories s
        INNER JOIN interactive_story_nodes n
          ON n.story_id = s.id
          AND n.node_key = s.start_node_key
        WHERE ${field} = ?
          AND s.is_published = TRUE
          AND n.is_ending = FALSE
        ${lock ? "FOR UPDATE" : ""}
      `,
    [identifier],
  );

  if (!rows[0]) {
    throw new StorySessionError(
      404,
      "STORY_NOT_FOUND",
      "Interactive story is not available.",
    );
  }

  return rows[0];
}

async function findSessionByStory(
  connection: PoolConnection,
  userId: number,
  storyId: number,
  lock = false,
) {
  const [rows] = await connection.execute<SessionRow[]>(
    `
        SELECT *
        FROM interactive_story_sessions
        WHERE user_id = ?
          AND story_id = ?
        ${lock ? "FOR UPDATE" : ""}
      `,
    [userId, storyId],
  );

  return rows[0] ?? null;
}

async function getOwnedSession(
  connection: PoolConnection,
  userId: number,
  sessionId: number,
): Promise<SessionRow> {
  const [rows] = await connection.execute<SessionRow[]>(
    `
        SELECT *
        FROM interactive_story_sessions
        WHERE id = ?
          AND user_id = ?
        FOR UPDATE
      `,
    [sessionId, userId],
  );

  if (!rows[0]) {
    throw new StorySessionError(
      404,
      "SESSION_NOT_FOUND",
      "Story session not found.",
    );
  }

  return rows[0];
}

async function buildSessionSnapshot(
  connection: PoolConnection,
  session: SessionRow,
  story: StoryRow,
) {
  const [nodes] = await connection.execute<NodeRow[]>(
    `
        SELECT
          node_key,
          title,
          narrative,
          is_ending
        FROM interactive_story_nodes
        WHERE story_id = ?
          AND node_key = ?
      `,
    [session.story_id, session.current_node_key],
  );

  const node = nodes[0];

  if (!node) {
    throw new Error("Current story node is invalid.");
  }

  const isEnding = Boolean(node.is_ending);

  if (isEnding !== (session.status === "completed")) {
    throw new Error("Story session status is inconsistent.");
  }

  let choices: ChoiceRow[] = [];

  if (!isEnding) {
    const [rows] = await connection.execute<ChoiceRow[]>(
      `
          SELECT id, label
          FROM interactive_story_choices
          WHERE story_id = ?
            AND from_node_key = ?
          ORDER BY sort_order ASC
        `,
      [session.story_id, session.current_node_key],
    );

    choices = rows;

    if (choices.length === 0) {
      throw new Error("Non-ending story node has no choices.");
    }
  }

  const [steps] = await connection.execute<StepRow[]>(
    `
        SELECT
          step_number,
          choice_id,
          choice_label,
          from_node_key,
          to_node_key,
          to_node_title,
          state_before,
          state_after,
          transition_matrix,
          is_ending
        FROM interactive_story_steps
        WHERE session_id = ?
          AND run_number = ?
        ORDER BY step_number ASC
      `,
    [session.id, session.run_number],
  );

  return {
    id: session.id,

    story: {
      id: story.id,
      slug: story.slug,
      title: story.title,
    },

    status: session.status,

    runNumber: session.run_number,
    revision: session.revision,
    stepCount: session.step_count,

    state: parseStoredNarrativeState(session.narrative_state),

    currentNode: {
      nodeKey: node.node_key,
      title: node.title,
      narrative: node.narrative,
      isEnding,
    },

    choices: choices.map((choice) => ({
      id: choice.id,
      label: choice.label,
    })),

    history: steps.map((step) => ({
      stepNumber: step.step_number,
      choiceId: step.choice_id,
      choiceLabel: step.choice_label,

      fromNodeKey: step.from_node_key,
      toNodeKey: step.to_node_key,
      toNodeTitle: step.to_node_title,

      stateBefore: parseStoredNarrativeState(step.state_before),

      stateAfter: parseStoredNarrativeState(step.state_after),

      matrix: parseStoredTransitionMatrix(step.transition_matrix),

      isEnding: Boolean(step.is_ending),
    })),
  };
}

export function getStorySession(userId: number, slug: string) {
  return withTransaction(async (connection) => {
    const story = await getPublishedStory(connection, slug);

    const session = await findSessionByStory(connection, userId, story.id);

    if (!session) return null;

    return buildSessionSnapshot(connection, session, story);
  });
}

export function startStorySession(userId: number, slug: string) {
  return withTransaction(async (connection) => {
    // Serialize concurrent starts for
    // the same curated story.
    const story = await getPublishedStory(connection, slug, true);

    const existing = await findSessionByStory(
      connection,
      userId,
      story.id,
      true,
    );

    if (existing) {
      return buildSessionSnapshot(connection, existing, story);
    }

    const initialState = parseStoredNarrativeState(story.initial_state);

    const [result] = await connection.execute<ResultSetHeader>(
      `
            INSERT INTO interactive_story_sessions (
              user_id,
              story_id,
              current_node_key,
              narrative_state,
              started_at
            )
            VALUES (?, ?, ?, ?, UTC_TIMESTAMP())
          `,
      [userId, story.id, story.start_node_key, JSON.stringify(initialState)],
    );

    const session = await getOwnedSession(connection, userId, result.insertId);

    return buildSessionSnapshot(connection, session, story);
  });
}

export function applyStoryChoice(
  userId: number,
  sessionId: number,
  choiceId: number,
  expectedRevision: number,
) {
  return withTransaction(async (connection) => {
    const session = await getOwnedSession(connection, userId, sessionId);

    assertSessionRevision(session.revision, expectedRevision);

    if (session.status === "completed") {
      throw new StorySessionError(
        409,
        "STORY_COMPLETED",
        "This story has already been completed.",
      );
    }

    if (session.step_count >= MAX_STEPS_PER_RUN) {
      throw new StorySessionError(
        409,
        "STEP_LIMIT_REACHED",
        "Story step limit reached. Restart the story.",
      );
    }

    const story = await getPublishedStory(connection, session.story_id);

    const [rows] = await connection.execute<TransitionChoiceRow[]>(
      `
            SELECT
              c.id,
              c.label,
              c.to_node_key,
              c.transition_matrix,
              n.title AS to_node_title,
              n.is_ending
            FROM interactive_story_choices c
            INNER JOIN interactive_story_nodes n
              ON n.story_id = c.story_id
              AND n.node_key = c.to_node_key
            WHERE c.id = ?
              AND c.story_id = ?
              AND c.from_node_key = ?
          `,
      [choiceId, session.story_id, session.current_node_key],
    );

    const choice = rows[0];

    if (!choice) {
      throw new StorySessionError(
        404,
        "CHOICE_NOT_AVAILABLE",
        "This choice is not available in the current scene.",
      );
    }

    // Read authoritative state and matrix
    // from the database.
    const previousState = parseStoredNarrativeState(session.narrative_state);

    const matrix = parseStoredTransitionMatrix(choice.transition_matrix);

    const result = applyStateTransition(previousState, matrix);

    const isEnding = Boolean(choice.is_ending);

    const nextStatus: SessionStatus = isEnding ? "completed" : "in_progress";

    const nextStep = session.step_count + 1;

    await connection.execute(
      `
          INSERT INTO interactive_story_steps (
            session_id,
            run_number,
            step_number,
            choice_id,
            choice_label,
            from_node_key,
            to_node_key,
            to_node_title,
            state_before,
            state_after,
            transition_matrix,
            is_ending
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
      [
        session.id,
        session.run_number,
        nextStep,
        choice.id,
        choice.label,
        session.current_node_key,
        choice.to_node_key,
        choice.to_node_title,
        JSON.stringify(previousState),
        JSON.stringify(result.nextState),
        JSON.stringify(matrix),
        isEnding,
      ],
    );

    await connection.execute(
      `
          UPDATE interactive_story_sessions
          SET
            current_node_key = ?,
            narrative_state = ?,
            status = ?,
            revision = revision + 1,
            step_count = ?,
            completed_at = CASE
              WHEN ? = 'completed'
              THEN UTC_TIMESTAMP()
              ELSE NULL
            END
          WHERE id = ?
            AND user_id = ?
        `,
      [
        choice.to_node_key,
        JSON.stringify(result.nextState),
        nextStatus,
        nextStep,
        nextStatus,
        session.id,
        userId,
      ],
    );

    const updated = await getOwnedSession(connection, userId, session.id);

    return buildSessionSnapshot(connection, updated, story);
  });
}

export function restartStorySession(
  userId: number,
  sessionId: number,
  expectedRevision: number,
) {
  return withTransaction(async (connection) => {
    const session = await getOwnedSession(connection, userId, sessionId);

    assertSessionRevision(session.revision, expectedRevision);

    const story = await getPublishedStory(connection, session.story_id);

    const initialState = parseStoredNarrativeState(story.initial_state);

    await connection.execute(
      `
          UPDATE interactive_story_sessions
          SET
            current_node_key = ?,
            narrative_state = ?,
            status = 'in_progress',
            run_number = run_number + 1,
            revision = revision + 1,
            step_count = 0,
            started_at = UTC_TIMESTAMP(),
            completed_at = NULL
          WHERE id = ?
            AND user_id = ?
        `,
      [story.start_node_key, JSON.stringify(initialState), session.id, userId],
    );

    const updated = await getOwnedSession(connection, userId, session.id);

    return buildSessionSnapshot(connection, updated, story);
  });
}
