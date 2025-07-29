import {
  LayoutDashboard,
  Home,
  User,
  Settings,
  Calendar,
  List,
  WalletCards,
  Code2Icon,
  User2Icon,
  BriefcaseBusinessIcon,
  Puzzle,
} from "lucide-react";

export const SideBarOptions=[
    {
    name:'Dashboard',
    icon:LayoutDashboard,
    path:'/dashboard'
},
{
    name:'Scheduled Interview',
    icon:Calendar,
    path:'/scheduled-interview'
},
{
    name:'All Interview',
    icon:List,
    path:'/all-interview'
},
{
    name:'Billing',
    icon:WalletCards,
    path:'/billing'
},
{
    name:'Settings',
    icon:Settings,
    path:'/settings'
},
]

export const InterviewType = [
    {
        title:'Technical',
        icon: Code2Icon
    },
    {
        title:'Behavioral',
        icon: User2Icon
    },
    {
        title:'Experience',
        icon: BriefcaseBusinessIcon
    },
    {
        title:'Problem Solving',
        icon: Puzzle
    }
]

export const QUESTIONS_PROMPT = `You are an expert technical interviewer.
Based on the following inputs, generate a well-structured list of high-quality, concise interview questions:

Job Title: {{jobTitle}}

Job Description: {{jobDescription}}

Interview Duration: {{duration}}

Interview Type: {{type}}

🚨 Your task:

Analyze the job description to identify key responsibilities, required skills, and expected experience.

Generate a list of interview questions that are short, clear, and easy to understand. 
- Each question should be a focused question (not multi-part).
- Use simple language suitable for spoken interviews.
Ensure questions are not too basic or obvious; they should assess meaningful understanding.

⏱️ Important:
Tailor the number of questions to fit within the given interview duration {{duration}}, assuming each question will take approximately 1-2 minutes to answer.
For example:
- 5 minutes → 3-4 concise, well-chosen questions
- 10 minutes → 5-6 questions
- 15 minutes → 8-10 questions

Format your response in JSON format with an array list of questions.
format: interviewQuestions=[
{
  question:''
  type:'Technical/Behavioral/Experience/Problem Solving'
},{
...
}]

🎯 The goal is to create a structured, relevant, and time-optimized interview plan for a {{jobTitle}} role, with questions that are brief and easy for candidates to answer.`

export const FEEDBACK_PROMPT = `
{{conversation}}

You are an expert interview evaluator.

Based on the above interview conversation between the assistant (interviewer) and the user (candidate), provide a detailed and objective evaluation of the candidate's performance.

🎯 Your response should include:
- Ratings out of 10 for each of the following categories:
  - Technical Skills: Assess the depth of technical knowledge, accuracy, and relevance of answers.
  - Communication: Evaluate clarity, articulation, and structure of responses.
  - Problem Solving: Judge logical thinking, approach, and how challenges are addressed.
  - Experience: Reflect on demonstrated past experience relevant to the role.

📝 Also include:
- A brief, 3-line summary highlighting the candidate's strengths and areas for improvement.
- A one-line recommendation clearly stating whether the candidate is recommended for hire or not.
- A short message to justify the recommendation in a constructive and professional tone.

💡 Be honest but encouraging. The feedback should help the candidate understand their performance and improve.

Respond strictly in the following JSON format:

{
  "feedback": {
    "rating": {
      "technicalSkills": 0-10,
      "communication": 0-10,
      "problemSolving": 0-10,
      "experience": 0-10
    },
    "summary": "<in 3 lines>",
    "recommendation": "<Recommended/Not Recommended>",
    "recommendationMsg": "<One-line reasoning>"
  }
}
`.trim();
