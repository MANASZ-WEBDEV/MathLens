export type SchemaType = 'train' | 'work' | 'unknown';

export interface ExtractedVariable {
  id: string;
  name: string;
  value: number;
  unit: string;
  min: number;
  max: number;
}

export interface ParsedSchema {
  type: SchemaType;
  variables: ExtractedVariable[];
  question: string;
}

export const SAMPLE_PROBLEMS = [
  {
    title: "Meeting Trains",
    text: "Train A leaves Chicago traveling at 60 mph. Train B leaves New York traveling towards Chicago at 40 mph. The total distance between the cities is 500 miles. At what time will they meet?"
  },
  {
    title: "Working Together",
    text: "Alice can paint a room in 5 hours. Bob can paint the same room in 8 hours. How long will it take them to paint 1 room working together?"
  }
];

export function parseProblemText(text: string): ParsedSchema {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('train') || lowerText.includes('travel') || lowerText.includes('distance')) {
    // Basic heuristic to find numbers near keywords
    const speeds = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:mph|km\/h|m\/s)/gi)];
    const distances = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:miles|km|meters)/gi)];
    
    let speedA = 60, speedB = 40, distance = 500;
    
    if (speeds.length >= 1) speedA = parseFloat(speeds[0][1]);
    if (speeds.length >= 2) speedB = parseFloat(speeds[1][1]);
    if (distances.length >= 1) distance = parseFloat(distances[0][1]);
    
    return {
      type: 'train',
      variables: [
        { id: 'speedA', name: 'Speed of Train A', value: speedA, unit: 'mph', min: 10, max: 200 },
        { id: 'speedB', name: 'Speed of Train B', value: speedB, unit: 'mph', min: 10, max: 200 },
        { id: 'distance', name: 'Total Distance', value: distance, unit: 'miles', min: 100, max: 2000 },
      ],
      question: "How long until they meet?"
    };
  }
  
  if (lowerText.includes('paint') || lowerText.includes('build') || lowerText.includes('work') || lowerText.includes('room')) {
    const times = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:hours|days|minutes)/gi)];
    const jobs = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:room|house|job)/gi)];
    
    let timeA = 5, timeB = 8, jobCount = 1;
    if (times.length >= 1) timeA = parseFloat(times[0][1]);
    if (times.length >= 2) timeB = parseFloat(times[1][1]);
    if (jobs.length >= 1) jobCount = parseFloat(jobs[0][1]);
    
    return {
      type: 'work',
      variables: [
        { id: 'timeA', name: 'Time for Person A', value: timeA, unit: 'hours', min: 1, max: 50 },
        { id: 'timeB', name: 'Time for Person B', value: timeB, unit: 'hours', min: 1, max: 50 },
        { id: 'jobCount', name: 'Total Jobs', value: jobCount, unit: 'jobs', min: 1, max: 10 },
      ],
      question: "How long will it take them working together?"
    };
  }
  
  return {
    type: 'unknown',
    variables: [],
    question: ""
  };
}
