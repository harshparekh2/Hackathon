import { GoogleGenerativeAI } from '@google/generative-ai';
import { Batch, Classroom, Faculty, Subject, TimeSlot } from '../types';

interface Break {
  name: string;
  start_time: string;
  end_time: string;
  days: string[];
}

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
if (!API_KEY) {
  throw new Error('VITE_GEMINI_API_KEY is not set in the environment variables.');
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

export const generateTimetableWithAI = async (
  batch: Batch,
  subjects: Subject[],
  faculty: Faculty[],
  classrooms: Classroom[],
  breaks: Break[],
  days: string[],
  timeSlots: string[]
): Promise<Partial<TimeSlot>[]> => {
  const prompt = `
    You are an expert university timetable scheduler. Your task is to generate a clash-free weekly timetable for a specific student batch.

    **Input Data:**

    1.  **Target Batch:** ${JSON.stringify(batch, null, 2)}
    2.  **Subjects to Schedule:** ${JSON.stringify(subjects, null, 2)}
    3.  **Available Faculty:** ${JSON.stringify(faculty, null, 2)}
    4.  **Available Classrooms:** ${JSON.stringify(classrooms, null, 2)}
    5.  **Scheduled Breaks:** ${JSON.stringify(breaks, null, 2)}
    6.  **Working Days:** ${JSON.stringify(days)}
    7.  **Time Slots:** ${JSON.stringify(timeSlots)}

    **Constraints (Strictly Follow):**

    1.  **No Clashes:**
        *   A faculty member cannot teach two classes at the same time.
        *   A classroom cannot host two classes at the same time.
        *   The target batch cannot have two classes at the same time.
    2.  **Resource Matching:**
        *   Assign a faculty member ONLY if they are qualified for the subject (check the 'subjects' array in the faculty data).
        *   Assign a classroom ONLY if its capacity is greater than or equal to the batch's strength.
        *   Subjects of type 'lab' MUST be assigned to classrooms of type 'lab'. Lecture/seminar subjects can be in 'lecture' or 'seminar' rooms.
    3.  **Availability:**
        *   Respect each faculty member's 'availability' schedule. Do not schedule them outside of their available time slots for a given day.
        *   Do not schedule any classes during the specified break times.
    4.  **Workload:**
        *   Try to distribute classes evenly throughout the week. Avoid scheduling too many classes on a single day.
        *   Do not exceed a faculty member's 'maxHoursPerWeek'.

    **Output Format:**

    Return ONLY a valid JSON array of timetable slot objects. Do not include any other text, explanations, or markdown formatting. The JSON array should look like this:

    \`\`\`json
    [
      {
        "day": "Monday",
        "start_time": "09:00",
        "end_time": "10:00",
        "subject_id": "subject-uuid",
        "faculty_id": "faculty-uuid",
        "classroom_id": "classroom-uuid"
      },
      {
        "day": "Tuesday",
        "start_time": "11:00",
        "end_time": "12:00",
        "subject_id": "another-subject-uuid",
        "faculty_id": "another-faculty-uuid",
        "classroom_id": "another-classroom-uuid"
      }
    ]
    \`\`\`

    Generate the timetable now based on these rules.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean the response to extract only the JSON part
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const generatedSlots = JSON.parse(jsonString) as Partial<TimeSlot>[];
    return generatedSlots;
  } catch (error) {
    console.error('Error generating timetable with Gemini:', error);
    throw new Error('Failed to generate timetable. The AI model returned an invalid response or an error occurred.');
  }
};
