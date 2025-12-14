export interface Vehicule {
  _id: string;
  immatriculation: string;
  type: string[];
  marque: string;
  modele: string;
  typeCarburant: string;
  kilometreCompteur: number;
}

export interface Trajet {
  _id: string;
  motif: string[];
  date: string;
  heure: string;
  kmDepart: number;
  kmArriver?: number;
  distanceParcourue?: number;
  status: 'en cours' | 'terminé';
  vehicule: Vehicule;
  conducteur: {
    _id: string;
    nom: string;
    prenom: string;
    matricule: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrajetData {
  motif: string[];
  vehicule: string;
  kmDepart: number;
}

export interface UpdateTrajetData {
  kmArriver: number;
  status: 'terminé' | 'en cours';
  distanceParcourue?: number; 
}