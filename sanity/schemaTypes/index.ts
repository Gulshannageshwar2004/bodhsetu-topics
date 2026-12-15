import { type SchemaTypeDefinition } from "sanity";
import { subjectType } from "./subject";
import { topicType } from "../topic";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [subjectType, topicType],
};