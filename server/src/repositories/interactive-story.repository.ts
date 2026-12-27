import type { RowDataPacket } from "mysql2";

import { pool } from "../config/database.js";

export type StoryTheme =
  | "heartbreak"
  | "friendship"
  | "loneliness"
  | "self-discovery";

interface StoryRow extends RowDataPacket {
  id: number;
  slug: string;
  title: string;
  description: string;
  theme: StoryTheme;
}

interface PreviewRow extends StoryRow {
  node_key: string;
  node_title: string;
  narrative: string;
}

interface ChoiceRow extends RowDataPacket {
  id: number;
  label: string;
}

function mapStory(row: StoryRow) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    theme: row.theme,
  };
}

export async function findInteractiveStories() {
  const [rows] = await pool.execute<StoryRow[]>(
    `
        SELECT
          s.id,
          s.slug,
          s.title,
          s.description,
          s.theme
        FROM interactive_stories s
        INNER JOIN interactive_story_nodes n
          ON n.story_id = s.id
          AND n.node_key = s.start_node_key
        WHERE s.is_published = TRUE
          AND n.is_ending = FALSE
        ORDER BY s.id ASC
        LIMIT 50
      `,
  );

  return rows.map(mapStory);
}

export async function findInteractiveStoryPreview(slug: string) {
  const [rows] = await pool.execute<PreviewRow[]>(
    `
        SELECT
          s.id,
          s.slug,
          s.title,
          s.description,
          s.theme,
          n.node_key,
          n.title AS node_title,
          n.narrative
        FROM interactive_stories s
        INNER JOIN interactive_story_nodes n
          ON n.story_id = s.id
          AND n.node_key = s.start_node_key
        WHERE s.slug = ?
          AND s.is_published = TRUE
          AND n.is_ending = FALSE
        LIMIT 1
      `,
    [slug],
  );

  const row = rows[0];

  if (!row) return null;

  const [choices] = await pool.execute<ChoiceRow[]>(
    `
        SELECT id, label
        FROM interactive_story_choices
        WHERE story_id = ?
          AND from_node_key = ?
        ORDER BY sort_order ASC
      `,
    [row.id, row.node_key],
  );

  return {
    ...mapStory(row),

    opening: {
      nodeKey: row.node_key,
      title: row.node_title,
      narrative: row.narrative,
      choices: choices.map((choice) => ({
        id: choice.id,
        label: choice.label,
      })),
    },
  };
}

interface StateLabRow extends RowDataPacket {
  slug: string;
  initial_state: unknown;
  choice_id: number | null;
  choice_label: string | null;
  transition_matrix: unknown;
}

export interface RawStoryStateLab {
  slug: string;
  initialState: unknown;

  choices: {
    id: number;
    label: string;
    matrix: unknown;
  }[];
}

export async function findStoryStateLab(
  slug: string,
): Promise<RawStoryStateLab | null> {
  const [rows] = await pool.execute<StateLabRow[]>(
    `
        SELECT
          s.slug,
          s.initial_state,
          c.id AS choice_id,
          c.label AS choice_label,
          c.transition_matrix
        FROM interactive_stories s
        INNER JOIN interactive_story_nodes n
          ON n.story_id = s.id
          AND n.node_key = s.start_node_key
        LEFT JOIN interactive_story_choices c
          ON c.story_id = s.id
          AND c.from_node_key = n.node_key
        WHERE s.slug = ?
          AND s.is_published = TRUE
          AND n.is_ending = FALSE
        ORDER BY c.sort_order ASC
      `,
    [slug],
  );

  const first = rows[0];

  if (!first) return null;

  return {
    slug: first.slug,
    initialState: first.initial_state,

    choices: rows.flatMap((row) =>
      row.choice_id !== null && row.choice_label !== null
        ? [
            {
              id: row.choice_id,
              label: row.choice_label,
              matrix: row.transition_matrix,
            },
          ]
        : [],
    ),
  };
}
