export interface Game {
  id: number;
  titre: string;
  description: string;
  imageUrl: string;
  prix: number;
  dateDeParution: string;
  editeur: string;
  quantiteEnStock: number;
  enAlerte: boolean;
  genres: Genre[];
  plateformes: Plateforme[];
}

export interface Genre {
  id: number;
  nom: string;
}

export interface Plateforme {
  id: number;
  nom: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface CartItem {
  jeu: Game;
  quantite: number;
}

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: 'CLIENT' | 'MANAGER';
  avatarUrl: string;
  adresseLivraison?: string;
}

export interface Order {
  id: number;
  client: any;
  dateCommande: string;
  statut: 'EN_ATTENTE' | 'PAYEE' | 'ANNULEE' | 'RETOURNEE';
  total: number;
  lignesCommande: OrderLine[];
  facture?: Invoice;
}

export interface OrderLine {
  jeu: Game;
  quantite: number;
  prixUnitaire: number;
}

export interface Invoice {
  id: number;
  numero: string;
  dateEmission: string;
  montantTotal: number;
}

export interface DashboardStats {
  revenue: number;
  orders: number;
  gamesSold: number;
  totalClients: number;
  alertGames: number;
}

export interface PaymentIntentResponse {
  clientSecret: string;
  commandeId: number;
  paymentIntentId: string;
}

export interface CheckoutSessionResponse {
  checkoutUrl: string;
  sessionId: string;
  commandeId: number;
}

export interface PaymentStatusResponse {
  status: string;
  stripePaymentId: string;
  commandeId: number;
  amount: number;
  message: string;
}
