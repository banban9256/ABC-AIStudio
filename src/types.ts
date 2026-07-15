export interface Book {
  id: string;
  title: string;
  author: string;
  publisher: string;
  price: number;
  priceString: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  sources?: Book[]; // RAG sources retrieved
}

export interface DashboardMetrics {
  totalBooks: number;
  averagePrice: number;
  totalInvestment: number;
  topPublisher: { name: string; count: number };
  aiSpecializedCount: number;
}
