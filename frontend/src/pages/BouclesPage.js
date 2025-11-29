import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { bouclesAPI, usersAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { toast } from 'sonner';
import { Plus, Search, Tag, Package, UserPlus } from 'lucide-react';

const BouclesPage = () => {
  const { t } = useLanguage();
  const [boucles, setBoucles] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  
  const [newBatch, setNewBatch] = useState({
    lot_number: '',
    quantity: 100,
    prefix: 'SN'
  });
  
  const [assignData, setAssignData] = useState({
    agent_id: '',
    lot_number: '',
    quantity: 10
  });

  const fetchData = async () => {
    try {
      const [bouclesRes, usersRes] = await Promise.all([
        bouclesAPI.getAll(),
        usersAPI.getAll()
      ]);
      setBoucles(bouclesRes.data);
      setAgents(usersRes.data.filter(u => u.role === 'agent'));
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateBatch = async () => {
    try {
      await bouclesAPI.createBatch(newBatch);
      toast.success(`${newBatch.quantity} boucles créées`);
      setCreateDialogOpen(false);
      setNewBatch({ lot_number: '', quantity: 100, prefix: 'SN' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    }
  };

  const handleAssign = async () => {
    try {
      await bouclesAPI.assign(assignData.agent_id, assignData.lot_number, assignData.quantity);
      toast.success('Boucles attribuées avec succès');
      setAssignDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    }
  };

  const statusColors = {
    stock: 'bg-green-100 text-green-800',
    used: 'bg-blue-100 text-blue-800',
    lost: 'bg-orange-100 text-orange-800',
    invalid: 'bg-red-100 text-red-800'
  };

  const filteredBoucles = boucles.filter(boucle => {
    const matchesSearch = !search || 
      boucle.code?.toLowerCase().includes(search.toLowerCase()) ||
      boucle.lot_number?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || boucle.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Group by lot for summary
  const lotSummary = boucles.reduce((acc, b) => {
    if (!acc[b.lot_number]) {
      acc[b.lot_number] = { total: 0, stock: 0, used: 0, assigned: 0 };
    }
    acc[b.lot_number].total++;
    if (b.status === 'stock') acc[b.lot_number].stock++;
    if (b.status === 'used') acc[b.lot_number].used++;
    if (b.assigned_to_agent) acc[b.lot_number].assigned++;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#1E4620] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="boucles-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-poppins text-2xl md:text-3xl font-bold text-gray-900">
            {t('boucles')}
          </h1>
          <p className="text-gray-600 mt-1">{boucles.length} boucles au total</p>
        </div>
        <div className="flex gap-3">
          <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="assign-btn">
                <UserPlus className="mr-2 h-4 w-4" />
                {t('assignToAgent')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Attribuer des boucles</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Agent</Label>
                  <Select value={assignData.agent_id} onValueChange={(v) => setAssignData({ ...assignData, agent_id: v })}>
                    <SelectTrigger data-testid="assign-agent-select">
                      <SelectValue placeholder="Sélectionner un agent" />
                    </SelectTrigger>
                    <SelectContent>
                      {agents.map(agent => (
                        <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Numéro de lot</Label>
                  <Select value={assignData.lot_number} onValueChange={(v) => setAssignData({ ...assignData, lot_number: v })}>
                    <SelectTrigger data-testid="assign-lot-select">
                      <SelectValue placeholder="Sélectionner un lot" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(lotSummary).map(lot => (
                        <SelectItem key={lot} value={lot}>{lot} ({lotSummary[lot].stock} disponibles)</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quantité</Label>
                  <Input
                    type="number"
                    value={assignData.quantity}
                    onChange={(e) => setAssignData({ ...assignData, quantity: parseInt(e.target.value) })}
                    data-testid="assign-quantity-input"
                  />
                </div>
                <Button onClick={handleAssign} className="w-full bg-[#1E4620] hover:bg-[#163818]" data-testid="confirm-assign-btn">
                  Attribuer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1E4620] hover:bg-[#163818]" data-testid="create-batch-btn">
                <Plus className="mr-2 h-4 w-4" />
                {t('createBatch')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un lot de boucles</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Numéro de lot</Label>
                  <Input
                    value={newBatch.lot_number}
                    onChange={(e) => setNewBatch({ ...newBatch, lot_number: e.target.value })}
                    placeholder="LOT002"
                    data-testid="lot-number-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Quantité</Label>
                  <Input
                    type="number"
                    value={newBatch.quantity}
                    onChange={(e) => setNewBatch({ ...newBatch, quantity: parseInt(e.target.value) })}
                    data-testid="quantity-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Préfixe</Label>
                  <Input
                    value={newBatch.prefix}
                    onChange={(e) => setNewBatch({ ...newBatch, prefix: e.target.value })}
                    placeholder="SN"
                    data-testid="prefix-input"
                  />
                </div>
                <Button onClick={handleCreateBatch} className="w-full bg-[#1E4620] hover:bg-[#163818]" data-testid="confirm-create-btn">
                  Créer le lot
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Object.entries(lotSummary).map(([lot, data]) => (
          <Card key={lot} className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#E8F5E9] rounded-lg flex items-center justify-center">
                  <Package className="text-[#1E4620]" size={20} />
                </div>
                <div>
                  <p className="font-semibold">{lot}</p>
                  <p className="text-xs text-gray-500">{data.total} boucles</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Badge className="bg-green-100 text-green-800">{data.stock} stock</Badge>
                <Badge className="bg-blue-100 text-blue-800">{data.used} utilisées</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Rechercher par code ou lot..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="search-input"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="status-filter">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="stock">{t('stock')}</SelectItem>
                <SelectItem value="used">{t('used')}</SelectItem>
                <SelectItem value="lost">{t('lost')}</SelectItem>
                <SelectItem value="invalid">{t('invalid')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Boucles Table */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-0">
          {filteredBoucles.length === 0 ? (
            <div className="text-center py-12">
              <Tag className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{t('noData')}</h3>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Code</TableHead>
                    <TableHead className="font-semibold">Lot</TableHead>
                    <TableHead className="font-semibold">Statut</TableHead>
                    <TableHead className="font-semibold">Agent attribué</TableHead>
                    <TableHead className="font-semibold">Animal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBoucles.slice(0, 100).map((boucle) => (
                    <TableRow key={boucle.id} className="hover:bg-gray-50">
                      <TableCell className="font-mono font-medium text-[#1E4620]">
                        {boucle.code}
                      </TableCell>
                      <TableCell>{boucle.lot_number}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[boucle.status]}>
                          {t(boucle.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {boucle.assigned_to_agent ? (
                          agents.find(a => a.id === boucle.assigned_to_agent)?.name || 'Agent'
                        ) : '-'}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {boucle.used_for_animal || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredBoucles.length > 100 && (
                <p className="text-center py-4 text-gray-500">Affichage limité à 100 boucles</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BouclesPage;
