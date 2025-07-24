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

Based on this interview conversation between the assistant and the user,  
give me feedback for the user interview. Provide ratings out of 10 for Technical Skills, Communication, Problem Solving, and Experience.  
Also, give me a summary in 3 lines about the interview and one line to indicate whether the candidate is recommended for hire or not, along with a message.  
Give the response in JSON format:  

{
  "feedback": {
    "rating": {
      "technicalSkills": 0-10,
      "communication": 0-10,
      "problemSolving": 0-10,
      "experience": 0-10
    },
    "summary": "<in 3 lines>",
    "recommendation": "",
    "recommendationMsg": ""
  }
}
`.trim();


