// university-data.js — fictional university information from the assignment brief.
//
// Kept in its own file, separate from the user's question and from the prompt.
// The agent never sees this array directly: it can only ask the custom tool to
// look up ONE topic at a time. Change a line here and the answers change, with
// no retraining of Gemini.

export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." }
];
