// types/blog.js

// No TypeScript in this project, so shared "types" are documented as
// JSDoc typedefs. Importing this file has no runtime effect — it exists
// purely so editors can offer autocomplete/inline docs across the
// frontend, and so the shape of BlogState is documented in exactly one
// place on the frontend side.

/**
 * @typedef {Object} TraceEntry
 * @property {"plan"|"write"|"illustrate"|"compose"} node
 * @property {"start"|"done"|"error"} status
 * @property {number} timestamp
 * @property {string} [message]
 */

/**
 * @typedef {Object} BlogState
 * @property {string} title
 * @property {string} [subtitle]
 * @property {string} [tone]
 * @property {string[]} [tags]
 * @property {string[]} [sections]
 * @property {string} [markdown]
 * @property {string[]} [palette]
 * @property {string} [eyebrow]
 * @property {string} [imageUrl]
 * @property {number} [wordCount]
 * @property {number} [readingTime]
 * @property {TraceEntry[]} [trace]
 */

/**
 * @typedef {Object} SSEEvent
 * @property {"node"|"final"|"error"} type
 * @property {string} [node]
 * @property {"start"|"done"|"error"} [status]
 * @property {object} [payload]
 * @property {BlogState} [state]
 * @property {string} [id]
 * @property {string} [message]
 */

export { };
