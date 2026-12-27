import type { PoolConnection, RowDataPacket } from "mysql2/promise";

import { summarizeStateJourney } from "@afterhours/matrix";

import { pool } from "../config/database.js";

import {
  parseStoredNarrativeState,
  parseStoredTransitionMatrix,
} from "../services/state-transition.service.js";

const PAGE_SIZE = 12;

interface ActiveJourneyRow extends RowDataPacket {
  session_id: number;
  story_id: number;
  slug: string;
  title: string;
  run_number: number;
  step_count: number;
  current_node_title: string;
}

interface CompletedJourneyRow extends RowDataPacket {
  ending_id: number;
  session_id: number;
  story_id: number;
  slug: string;
  title: string;
  run_number: number;
  step_count: number;
  ending_key: string;
  ending_title: string;
  final_state: unknown;
}

interface JourneyDetailRow extends CompletedJourneyRow {
  history_step_number: number;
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

function mapCompletedJourney(row: CompletedJourneyRow) {
  return {
    endingId: row.ending_id,
    sessionId: row.session_id,

    story: {
      id: row.story_id,
      slug: row.slug,
      title: row.title,
    },

    runNumber: row.run_number,
    stepCount: row.step_count,

    ending: {
      nodeKey: row.ending_key,
      title: row.ending_title,
    },

    finalState: parseStoredNarrativeState(row.final_state),
  };
}

async function readSnapshot<T>(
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

export function getStoryCollection(userId: number, beforeId: number | null) {
  return readSnapshot(async (connection) => {
    const [activeRows] = await connection.execute<ActiveJourneyRow[]>(
      `
          SELECT
            ss.id AS session_id,
            s.id AS story_id,
            s.slug,
            s.title,
            ss.run_number,
            ss.step_count,
            n.title AS current_node_title
          FROM interactive_story_sessions ss
          INNER JOIN interactive_stories s
            ON s.id = ss.story_id
          INNER JOIN interactive_story_nodes n
            ON n.story_id = ss.story_id
            AND n.node_key = ss.current_node_key
          WHERE ss.user_id = ?
            AND ss.status = 'in_progress'
            AND s.is_published = TRUE
          ORDER BY ss.updated_at DESC, ss.id DESC
        `,
      [userId],
    );

    const [completedRows] = await connection.execute<CompletedJourneyRow[]>(
      `
          SELECT
            e.id AS ending_id,
            ss.id AS session_id,
            s.id AS story_id,
            s.slug,
            s.title,
            e.run_number,
            e.step_number AS step_count,
            e.to_node_key AS ending_key,
            e.to_node_title AS ending_title,
            e.state_after AS final_state
          FROM interactive_story_steps e
          INNER JOIN interactive_story_sessions ss
            ON ss.id = e.session_id
          INNER JOIN interactive_stories s
            ON s.id = ss.story_id
          WHERE ss.user_id = ?
            AND e.is_ending = TRUE
            AND (? IS NULL OR e.id < ?)
          ORDER BY e.id DESC
          LIMIT ${PAGE_SIZE + 1}
        `,
      [userId, beforeId, beforeId],
    );

    const hasMore = completedRows.length > PAGE_SIZE;
    const page = completedRows.slice(0, PAGE_SIZE);

    return {
      activeJourneys: activeRows.map((row) => ({
        sessionId: row.session_id,

        story: {
          id: row.story_id,
          slug: row.slug,
          title: row.title,
        },

        runNumber: row.run_number,
        stepCount: row.step_count,
        currentNodeTitle: row.current_node_title,
      })),

      completedJourneys: page.map(mapCompletedJourney),

      nextCursor: hasMore ? page[page.length - 1].ending_id : null,
    };
  });
}

export async function getCompletedJourney(userId: number, endingId: number) {
  const [rows] = await pool.execute<JourneyDetailRow[]>(
    `
        SELECT
          e.id AS ending_id,
          ss.id AS session_id,
          s.id AS story_id,
          s.slug,
          s.title,
          e.run_number,
          e.step_number AS step_count,
          e.to_node_key AS ending_key,
          e.to_node_title AS ending_title,
          e.state_after AS final_state,

          h.step_number AS history_step_number,
          h.choice_id,
          h.choice_label,
          h.from_node_key,
          h.to_node_key,
          h.to_node_title,
          h.state_before,
          h.state_after,
          h.transition_matrix,
          h.is_ending

        FROM interactive_story_steps e

        INNER JOIN interactive_story_sessions ss
          ON ss.id = e.session_id

        INNER JOIN interactive_stories s
          ON s.id = ss.story_id

        INNER JOIN interactive_story_steps h
          ON h.session_id = e.session_id
          AND h.run_number = e.run_number
          AND h.step_number <= e.step_number

        WHERE e.id = ?
          AND ss.user_id = ?
          AND e.is_ending = TRUE

        ORDER BY h.step_number ASC
      `,
    [endingId, userId],
  );

  if (!rows[0]) {
    return null;
  }

  const journey = mapCompletedJourney(rows[0]);

  const history = rows.map((row) => ({
    stepNumber: row.history_step_number,
    choiceId: row.choice_id,
    choiceLabel: row.choice_label,

    fromNodeKey: row.from_node_key,
    toNodeKey: row.to_node_key,
    toNodeTitle: row.to_node_title,

    stateBefore: parseStoredNarrativeState(row.state_before),

    stateAfter: parseStoredNarrativeState(row.state_after),

    matrix: parseStoredTransitionMatrix(row.transition_matrix),

    isEnding: Boolean(row.is_ending),
  }));

  return {
    ...journey,

    history,

    matrixSummary: summarizeStateJourney(
      journey.finalState,
      journey.stepCount,
      history,
    ),
  };
}
