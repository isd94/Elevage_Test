import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Home, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="text-center">
        <h1 className="font-poppins text-8xl font-bold text-[#1E4620]">404</h1>
        <p className="text-2xl font-semibold text-gray-900 mt-4">Page non trouvee</p>
        <p className="text-gray-600 mt-2">La page que vous recherchez n&apos;existe pas ou a ete deplacee.</p>
        <div className="flex gap-4 justify-center mt-8">
          <Button variant="outline" asChild>
            <Link to="/" className="flex items-center gap-2">
              <ArrowLeft size={18} />
              Retour
            </Link>
          </Button>
          <Button asChild className="bg-[#1E4620] hover:bg-[#163818]">
            <Link to="/dashboard" className="flex items-center gap-2">
              <Home size={18} />
              Tableau de bord
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
