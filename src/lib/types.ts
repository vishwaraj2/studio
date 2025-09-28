export interface DeliveryRequest {
  id?: string;
  payload: string;
  status: 'pending' | 'in-progress' | 'delivered' | 'cancelled';
  lat: number;
  lng: number;
  timestamp: number;
  isUrgent?: boolean;
  urgencyReason?: string;
}

export interface LiveReport {
  id?: string;
  videoUrl: string;
  lat: number;
  lng: number;
  timestamp: number;
}
