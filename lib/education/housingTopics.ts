import { CALIFORNIA_LINE, CONNECT_LINE, MORTGAGE_LATER_LINE, VA_LINE } from "@/lib/compliance";

export type HousingTopic = {
  id: string;
  title: string;
  body: string;
};

/** Educational notes shared by the site and the app. No prices or payment figures. */
export const HOUSING_TOPICS: HousingTopic[] = [
  {
    id: "connect",
    title: "A local agent",
    body: CONNECT_LINE,
  },
  {
    id: "california",
    title: "California license",
    body: CALIFORNIA_LINE,
  },
  {
    id: "va",
    title: "VA financing",
    body: VA_LINE,
  },
  {
    id: "later",
    title: "Later",
    body: MORTGAGE_LATER_LINE,
  },
];
