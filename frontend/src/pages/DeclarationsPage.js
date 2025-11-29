import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { declarationsAPI, animalsAPI, usersAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { AlertTriangle, ShoppingCart, Search as SearchIcon, FileText, Plus } from 'lucide-react';

const DeclarationsPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [declarations, setDeclarations] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [eleveurs, setEleveurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [declarationType, setDeclarationType] = useState('loss');
  
  const [newDeclaration, setNewDeclaration] = useState({
    animal_id: '',
    type: 'loss',
    description: '',
    new_owner_id: ''
  });

  const fetchData = async () => {
    try {
      const [declRes, animalsRes] = await Promise.all([
        declarationsAPI.getAll(),
        animalsAPI.getAll()
      ]);
      setDeclarations(declRes.data);
      setAnimals(animalsRes.data);
      
      if (user?.role === 'admin' || user?.role === 'eleveur') {
        const usersRes = await usersAPI.getAll();
        setEleveurs(usersRes.data.filter(u => u.role === 'eleveur'));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDeclaration = async () => {
    try {
      await declarationsAPI.create({
        ...newDeclaration,
        type: declarationType
      });
      toast.success('Déclaration enregistrée');
      setDialogOpen(false);
      setNewDeclaration({ animal_id: '', type: 'loss', description: '', new_owner_id: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    }
  };

  const typeColors = {
    loss: 'bg-orange-100 text-orange-800',
    theft: 'bg-red-100 text-red-800',
    sale: 'bg-green-100 text-green-800'
  };

  const typeLabels = {
    loss: 'Perte',
    theft: 'Vol',
    sale: 'Vente'
  };

  const myAnimals = animals.filter(a => a.owner_id === user?.id || user?.role === 'admin');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#1E4620] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="declarations-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-poppins text-2xl md:text-3xl font-bold text-gray-900">
            {t('declarations')}
          </h1>
          <p className="text-gray-600 mt-1">{declarations.length} déclarations</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#1E4620] hover:bg-[#163818]" data-testid="new-declaration-btn">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle déclaration
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Nouvelle déclaration</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <Tabs value={declarationType} onValueChange={setDeclarationType}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="loss" className="flex items-center gap-2">
                    <SearchIcon size={16} />
                    Perte
                  </TabsTrigger>
                  <TabsTrigger value="theft" className="flex items-center gap-2">
                    <AlertTriangle size={16} />
                    Vol
                  </TabsTrigger>
                  <TabsTrigger value="sale" className="flex items-center gap-2">
                    <ShoppingCart size={16} />
                    Vente
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              
              <div className="space-y-2">
                <Label>Animal concerné</Label>
                <Select 
                  value={newDeclaration.animal_id} 
                  onValueChange={(v) => setNewDeclaration({ ...newDeclaration, animal_id: v })}
                >
                  <SelectTrigger data-testid="animal-select">
                    <SelectValue placeholder="Sélectionner un animal" />
                  </SelectTrigger>
                  <SelectContent>
                    {myAnimals.filter(a => a.status === 'active').map(animal => (
                      <SelectItem key={animal.id} value={animal.id}>
                        {animal.boucle_id} - {animal.race}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {declarationType === 'sale' && (
                <div className="space-y-2">
                  <Label>Nouveau propriétaire</Label>
                  <Select 
                    value={newDeclaration.new_owner_id} 
                    onValueChange={(v) => setNewDeclaration({ ...newDeclaration, new_owner_id: v })}
                  >
                    <SelectTrigger data-testid="new-owner-select">
                      <SelectValue placeholder="Sélectionner l'acheteur" />
                    </SelectTrigger>
                    <SelectContent>
                      {eleveurs.filter(e => e.id !== user?.id).map(eleveur => (
                        <SelectItem key={eleveur.id} value={eleveur.id}>
                          {eleveur.name} ({eleveur.region})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={newDeclaration.description}
                  onChange={(e) => setNewDeclaration({ ...newDeclaration, description: e.target.value })}
                  placeholder={declarationType === 'loss' ? 'Circonstances de la perte...' : 
                               declarationType === 'theft' ? 'Détails du vol...' : 'Détails de la vente...'}
                  rows={4}
                  data-testid="description-input"
                />
              </div>
              
              <Button 
                onClick={handleCreateDeclaration} 
                className="w-full bg-[#1E4620] hover:bg-[#163818]"
                data-testid="submit-declaration-btn"
              >
                Soumettre la déclaration
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Actions for Eleveur */}
      {user?.role === 'eleveur' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card 
            className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => { setDeclarationType('loss'); setDialogOpen(true); }}
          >
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <SearchIcon className="text-orange-600" size={24} />
              </div>
              <div>
                <p className="font-semibold">{t('declareLoss')}</p>
                <p className="text-sm text-gray-500">Animal égaré ou disparu</p>
              </div>
            </CardContent>
          </Card>
          <Card 
            className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => { setDeclarationType('theft'); setDialogOpen(true); }}
          >
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="text-red-600" size={24} />
              </div>
              <div>
                <p className="font-semibold">{t('declareTheft')}</p>
                <p className="text-sm text-gray-500">Signaler un vol</p>
              </div>
            </CardContent>
          </Card>
          <Card 
            className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => { setDeclarationType('sale'); setDialogOpen(true); }}
          >
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="text-green-600" size={24} />
              </div>
              <div>
                <p className="font-semibold">{t('declareSale')}</p>
                <p className="text-sm text-gray-500">Transférer la propriété</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Declarations Table */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="font-poppins text-lg">Historique des déclarations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {declarations.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{t('noData')}</h3>
              <p className="mt-2 text-gray-500">Aucune déclaration enregistrée</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                    <TableHead className="font-semibold">Animal</TableHead>
                    <TableHead className="font-semibold">Description</TableHead>
                    <TableHead className="font-semibold">Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {declarations.map((decl) => {
                    const animal = animals.find(a => a.id === decl.animal_id);
                    return (
                      <TableRow key={decl.id} className="hover:bg-gray-50">
                        <TableCell>
                          {new Date(decl.created_at).toLocaleDateString('fr-FR')}
                        </TableCell>
                        <TableCell>
                          <Badge className={typeColors[decl.type]}>
                            {typeLabels[decl.type]}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono">
                          {animal?.boucle_id || decl.animal_id}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {decl.description || '-'}
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-blue-100 text-blue-800">
                            {decl.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DeclarationsPage;
