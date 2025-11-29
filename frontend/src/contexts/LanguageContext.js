import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  fr: {
    // Auth
    login: 'Connexion',
    logout: 'Déconnexion',
    register: 'Inscription',
    email: 'Email',
    password: 'Mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    forgotPassword: 'Mot de passe oublié ?',
    loginWithGoogle: 'Connexion avec Google',
    name: 'Nom complet',
    phone: 'Téléphone',
    region: 'Région',
    
    // Navigation
    dashboard: 'Tableau de bord',
    animals: 'Animaux',
    users: 'Utilisateurs',
    agents: 'Agents',
    boucles: 'Boucles électroniques',
    movements: 'Mouvements',
    declarations: 'Déclarations',
    auditLogs: 'Journal d\'audit',
    statistics: 'Statistiques',
    verification: 'Vérification',
    slaughter: 'Abattage',
    certificates: 'Certificats',
    profile: 'Profil',
    settings: 'Paramètres',
    
    // Dashboard
    totalAnimals: 'Total Animaux',
    todayRegistrations: 'Enregistrements du jour',
    activeAgents: 'Agents actifs',
    pendingMovements: 'Mouvements en attente',
    animalsByStatus: 'Animaux par statut',
    animalsByRegion: 'Animaux par région',
    bouclesStock: 'Stock de boucles',
    
    // Animal
    newAnimal: 'Nouvel animal',
    registerAnimal: 'Enregistrer un animal',
    animalId: 'ID Boucle',
    race: 'Race',
    sex: 'Sexe',
    male: 'Mâle',
    female: 'Femelle',
    age: 'Âge (mois)',
    weight: 'Poids (kg)',
    owner: 'Propriétaire',
    location: 'Localisation',
    photos: 'Photos',
    notes: 'Notes',
    naturalMarks: 'Marques naturelles',
    healthRecords: 'Dossier santé',
    movementHistory: 'Historique des mouvements',
    animalCard: 'Carte d\'identité',
    
    // Status
    active: 'Actif',
    lost: 'Perdu',
    stolen: 'Volé',
    slaughtered: 'Abattu',
    pending: 'En attente',
    sold: 'Vendu',
    
    // Boucles
    createBatch: 'Créer un lot',
    lotNumber: 'Numéro de lot',
    quantity: 'Quantité',
    assignToAgent: 'Attribuer à un agent',
    stock: 'En stock',
    used: 'Utilisée',
    invalid: 'Invalide',
    
    // Declarations
    declareLoss: 'Déclarer une perte',
    declareTheft: 'Déclarer un vol',
    declareSale: 'Déclarer une vente',
    newOwner: 'Nouveau propriétaire',
    description: 'Description',
    
    // Actions
    save: 'Enregistrer',
    cancel: 'Annuler',
    edit: 'Modifier',
    delete: 'Supprimer',
    search: 'Rechercher',
    filter: 'Filtrer',
    export: 'Exporter',
    print: 'Imprimer',
    verify: 'Vérifier',
    approve: 'Approuver',
    reject: 'Rejeter',
    submit: 'Soumettre',
    
    // Messages
    loading: 'Chargement...',
    noData: 'Aucune donnée',
    success: 'Succès',
    error: 'Erreur',
    confirmDelete: 'Confirmer la suppression',
    
    // Roles
    admin: 'Administrateur',
    agent: 'Agent identificateur',
    eleveur: 'Éleveur',
    collecteur: 'Collecteur',
    abattoir: 'Abattoir',
    
    // Verification
    scanId: 'Scanner / Entrer l\'ID',
    animalFound: 'Animal trouvé',
    animalNotFound: 'Animal non trouvé',
    compliant: 'Conforme',
    nonCompliant: 'Non conforme',
    
    // Slaughter
    declareSlaughter: 'Déclarer un abattage',
    incomingAnimals: 'Animaux entrants',
    generateCertificate: 'Générer certificat',
    
    // Welcome
    welcome: 'Bienvenue',
    welcomeMessage: 'Système d\'identification du bétail du Sénégal',
    
    // Misc
    selectRegion: 'Sélectionner une région',
    selectOwner: 'Sélectionner un propriétaire',
    gpsLocation: 'Localisation GPS',
    getLocation: 'Obtenir la position',
    uploadPhotos: 'Télécharger des photos',
    dateRegistered: 'Date d\'enregistrement',
    registeredBy: 'Enregistré par',
    lastUpdate: 'Dernière mise à jour',
  },
  en: {
    // Auth
    login: 'Login',
    logout: 'Logout',
    register: 'Register',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm password',
    forgotPassword: 'Forgot password?',
    loginWithGoogle: 'Login with Google',
    name: 'Full name',
    phone: 'Phone',
    region: 'Region',
    
    // Navigation
    dashboard: 'Dashboard',
    animals: 'Animals',
    users: 'Users',
    agents: 'Agents',
    boucles: 'Electronic Tags',
    movements: 'Movements',
    declarations: 'Declarations',
    auditLogs: 'Audit Logs',
    statistics: 'Statistics',
    verification: 'Verification',
    slaughter: 'Slaughter',
    certificates: 'Certificates',
    profile: 'Profile',
    settings: 'Settings',
    
    // Dashboard
    totalAnimals: 'Total Animals',
    todayRegistrations: 'Today\'s Registrations',
    activeAgents: 'Active Agents',
    pendingMovements: 'Pending Movements',
    animalsByStatus: 'Animals by Status',
    animalsByRegion: 'Animals by Region',
    bouclesStock: 'Tags Stock',
    
    // Animal
    newAnimal: 'New Animal',
    registerAnimal: 'Register Animal',
    animalId: 'Tag ID',
    race: 'Breed',
    sex: 'Sex',
    male: 'Male',
    female: 'Female',
    age: 'Age (months)',
    weight: 'Weight (kg)',
    owner: 'Owner',
    location: 'Location',
    photos: 'Photos',
    notes: 'Notes',
    naturalMarks: 'Natural Marks',
    healthRecords: 'Health Records',
    movementHistory: 'Movement History',
    animalCard: 'Identity Card',
    
    // Status
    active: 'Active',
    lost: 'Lost',
    stolen: 'Stolen',
    slaughtered: 'Slaughtered',
    pending: 'Pending',
    sold: 'Sold',
    
    // Boucles
    createBatch: 'Create Batch',
    lotNumber: 'Lot Number',
    quantity: 'Quantity',
    assignToAgent: 'Assign to Agent',
    stock: 'In Stock',
    used: 'Used',
    invalid: 'Invalid',
    
    // Declarations
    declareLoss: 'Declare Loss',
    declareTheft: 'Declare Theft',
    declareSale: 'Declare Sale',
    newOwner: 'New Owner',
    description: 'Description',
    
    // Actions
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    print: 'Print',
    verify: 'Verify',
    approve: 'Approve',
    reject: 'Reject',
    submit: 'Submit',
    
    // Messages
    loading: 'Loading...',
    noData: 'No data',
    success: 'Success',
    error: 'Error',
    confirmDelete: 'Confirm deletion',
    
    // Roles
    admin: 'Administrator',
    agent: 'Field Agent',
    eleveur: 'Farmer',
    collecteur: 'Collector',
    abattoir: 'Slaughterhouse',
    
    // Verification
    scanId: 'Scan / Enter ID',
    animalFound: 'Animal Found',
    animalNotFound: 'Animal Not Found',
    compliant: 'Compliant',
    nonCompliant: 'Non-Compliant',
    
    // Slaughter
    declareSlaughter: 'Declare Slaughter',
    incomingAnimals: 'Incoming Animals',
    generateCertificate: 'Generate Certificate',
    
    // Welcome
    welcome: 'Welcome',
    welcomeMessage: 'Senegal Livestock Identification System',
    
    // Misc
    selectRegion: 'Select region',
    selectOwner: 'Select owner',
    gpsLocation: 'GPS Location',
    getLocation: 'Get Location',
    uploadPhotos: 'Upload Photos',
    dateRegistered: 'Date Registered',
    registeredBy: 'Registered By',
    lastUpdate: 'Last Update',
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'fr';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'fr' ? 'en' : 'fr');
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
