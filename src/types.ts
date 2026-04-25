export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  province: string;
  type: 'aluguer' | 'venda';
  ownerName: string;
  ownerPhone: string;
  images: string[];
  videos: string[];
  isSecure: boolean;
  status: 'active' | 'hidden';
  createdAt: any;
}

export interface ContactRequest {
  id: string;
  propertyId: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  visitDate: string;
  paymentProofUrl: string;
  status: 'pending' | 'verified' | 'rejected';
  amount: number;
  createdAt: any;
}

export const ANGOLA_PROVINCES = [
  "Bengo", "Benguela", "Bié", "Cabinda", "Cuando Cubango", "Cuanza Norte",
  "Cuanza Sul", "Cunene", "Huambo", "Huíla", "Luanda", "Lunda Norte",
  "Lunda Sul", "Malanje", "Moxico", "Namibe", "Uíge", "Zaire"
];
