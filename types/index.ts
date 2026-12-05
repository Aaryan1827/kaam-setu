export type Trade =
  | 'Mason'
  | 'Electrician'
  | 'Plumber'
  | 'Carpenter'
  | 'Painter'
  | 'Welder';

export type Availability = 'Available' | 'Busy' | 'Available Soon';

export type UserRole = 'customer' | 'worker';

export type Language = 'en' | 'hi' | 'mr';

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  beforeImg: string;
  afterImg: string;
  date: string;
}

export interface Worker {
  id: string; // e.g. KS-0001
  name: string;
  trade: Trade;
  skills: string[];
  experienceYears: number;
  city: string;
  area: string;
  availability: Availability;
  verified: boolean;
  phone: string;
  bio: string;
  photo: string;
  projects: Project[];
  dailyRate?: string;
  verifiedJobsCount?: number;
}

export interface Job {
  id: string;
  title: string;
  trade: Trade;
  city: string;
  area?: string;
  budget: string;
  duration: string;
  description: string;
  postedBy: string;
  applicants: string[]; // Worker IDs
  acceptedWorkerIds?: string[]; // Hired Worker IDs
  isCustomerCreated?: boolean;
  createdAt?: string;
  status?: 'Open' | 'In Progress' | 'Completed';
}

export interface Review {
  id: string;
  workerId: string;
  rating: number;
  comment: string;
  author: string;
  date?: string;
  confirmed?: boolean;
}
