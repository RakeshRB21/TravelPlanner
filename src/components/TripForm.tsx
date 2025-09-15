import React, { useState } from 'react';
import { MapPin, Calendar, Heart, DollarSign, Sparkles, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

interface TripFormProps {
  onTripGenerated?: (trip: any) => void;
}

const interests = [
  'Adventure', 'Culture', 'Food', 'Nature', 'History', 'Art', 'Shopping',
  'Nightlife', 'Photography', 'Relaxation', 'Sports', 'Museums'
];

const budgetOptions = [
  { value: 'budget', label: 'Budget ($0-50/day)', icon: '$' },
  { value: 'medium', label: 'Medium ($50-150/day)', icon: '$$' },
  { value: 'luxury', label: 'Luxury ($150+/day)', icon: '$$$' }
];

export function TripForm({ onTripGenerated }: TripFormProps) {
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState(3);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [budget, setBudget] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { user } = useAuth();

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      // First, save the trip to the database
      const { data: trip, error: dbError } = await supabase
        .from('trips')
        .insert({
          user_id: user.id,
          destination,
          duration,
          interests: selectedInterests,
          budget,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Then call the edge function to generate the itinerary
      console.log('Calling edge function with:', {
        tripId: trip.id,
        destination,
        duration,
        interests: selectedInterests,
        budget,
      });

      const { data, error: functionError } = await supabase.functions.invoke(
        'generate-itinerary',
        {
          body: {
            tripId: trip.id,
            destination,
            duration,
            interests: selectedInterests,
            budget,
          },
        }
      );

      if (functionError) {
        console.error('Edge function error:', functionError);
        throw functionError;
      }

      console.log('Edge function response:', data);

      // Update the trip with the generated itinerary
      const { data: updatedTrip, error: updateError } = await supabase
        .from('trips')
        .update({ itinerary: data.itinerary })
        .eq('id', trip.id)
        .select()
        .single();

      if (updateError) throw updateError;

      onTripGenerated?.(updatedTrip);

    } catch (err: any) {
      console.error('Full error details:', err);
      setError(err.message || 'Failed to generate itinerary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Plan Your Perfect Trip</h2>
          <p className="text-gray-300">Tell us about your dream destination and let AI create your itinerary</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-6 text-red-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="destination" className="text-sm font-medium text-gray-200">
              Destination
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="Where do you want to go?"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="duration" className="text-sm font-medium text-gray-200">
              Duration (Days)
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="duration"
                type="number"
                min="1"
                max="30"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-200 flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Interests
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {interests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105 ${
                    selectedInterests.includes(interest)
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-200 flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Budget
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {budgetOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setBudget(option.value)}
                  className={`p-4 rounded-lg text-sm font-medium transition-all transform hover:scale-105 ${
                    budget === option.value
                      ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  <div className="text-lg mb-1">{option.icon}</div>
                  <div className="font-semibold">{option.label.split(' ')[0]}</div>
                  <div className="text-xs opacity-75">{option.label.split(' ').slice(1).join(' ')}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || selectedInterests.length === 0}
            className="w-full bg-gradient-to-r from-orange-600 to-pink-600 text-white py-4 px-6 rounded-lg font-semibold hover:from-orange-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Generating Your Perfect Trip...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate My Itinerary
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}