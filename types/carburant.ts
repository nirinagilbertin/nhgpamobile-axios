export interface Carburant {
  _id: string;
  date: string;
  litre: number;
  prixLitre: number;
  station: string;
  coutTotal: number;
  vehicule: {
    _id: string;
    immatriculation: string;
    marque: string;
    modele: string;
    typeCarburant: string;
  };
  conducteur: {
    _id: string;
    nom: string;
    prenom: string;
    matricule: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateCarburantData {
  date: string;
  litre: number;
  coutTotal: number;
  station: string;
  vehicule: string;
}

export interface UpdateCarburantData {
  date: string;
  litre: number;
  coutTotal: number;
  station: string;
  vehicule: string;
}