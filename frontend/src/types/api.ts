export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE';

export interface Project {
  id: number;
  name: string;
  code: string;
  maxHours: number;
  createdAt: string;
  tickets?: Ticket[];
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  estimatedHours: number;
  status: TicketStatus;
  createdAt: string;
  projectId: number;
  project?: Project;
}

export interface PaginatedTickets {
  data: Ticket[];
  total: number;
  count: number;
  offset: number;
  limit: number;
}
