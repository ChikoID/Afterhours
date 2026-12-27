export type StoryTheme =
  | "heartbreak"
  | "friendship"
  | "loneliness"
  | "self-discovery";

export interface InteractiveStory {
  id: number;
  slug: string;
  title: string;
  description: string;
  theme: StoryTheme;
}

export interface StoryChoicePreview {
  id: number;
  label: string;
}

export interface StoryOpening {
  nodeKey: string;
  title: string;
  narrative: string;
  choices: StoryChoicePreview[];
}

export interface InteractiveStoryPreview extends InteractiveStory {
  opening: StoryOpening;
}
