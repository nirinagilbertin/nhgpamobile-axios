export interface Conducteur {
  _id: string;
  matricule: string;
  nom: string;
  prenom: string;
  nomUtilisateur: string;
  role: 'chauffeur' | 'coursier' | 'superviseur';
  access: 'simple' | 'total';
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  nomUtilisateur: string;
  motDePasse: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  conducteur?: Conducteur;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: Conducteur | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
}