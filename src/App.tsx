import React, { useState } from 'react';
import { Plane, LogOut, History, Plus, User } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { AuthForm } from './components/AuthForm';
import { TripForm } from './components/TripForm';
import { TripDisplay } from './components/TripDisplay';
import { TripHistory } from './components/TripHistory';

type View = 'form' | 'history' | 'trip';

function App() {
  const { user, loading, signOut } = useAuth();
  const [currentView, setCurrentView] = useState<View>('form');
  const [selectedTrip, setSelectedTrip] = useState<any>(null);

  const handleTripGenerated = (trip: any) => {
    setSelectedTrip(trip);
    setCurrentView('trip');
  };

  const handleTripSelect = (trip: any) => {
    setSelectedTrip(trip);
    setCurrentView('trip');
  };

  const handleSignOut = async () => {
    await signOut();
    setCurrentView('form');
    setSelectedTrip(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">TripGenie</h1>
          </div>
          
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-gray-300 text-sm flex items-center gap-2">
                <User className="w-4 h-4" />
                {user.email}
              </span>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentView('form')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    currentView === 'form'
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  New Trip
                </button>
                
                <button
                  onClick={() => setCurrentView('history')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    currentView === 'history'
                      ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  <History className="w-4 h-4" />
                  History
                </button>
                
                <button
                  onClick={handleSignOut}
                  className="px-4 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-all flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className="flex items-center justify-center">
          {!user ? (
            <AuthForm />
          ) : currentView === 'form' ? (
            <TripForm onTripGenerated={handleTripGenerated} />
          ) : currentView === 'history' ? (
            <TripHistory onTripSelect={handleTripSelect} />
          ) : currentView === 'trip' && selectedTrip ? (
            <TripDisplay trip={selectedTrip} />
          ) : (
            <div className="text-white text-center">
              <p>Something went wrong. Please try again.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;