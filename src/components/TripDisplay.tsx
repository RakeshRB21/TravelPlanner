import React from 'react';
import { MapPin, Calendar, Heart, DollarSign, Clock, Star, Info, Plane, Hotel, Car, AlertCircle } from 'lucide-react';

interface TripDisplayProps {
  trip: {
    id: string;
    destination: string;
    duration: number;
    interests: string[];
    budget: string;
    itinerary: string;
    created_at: string;
  };
}

export function TripDisplay({ trip }: TripDisplayProps) {
  const formatItinerary = (itinerary: string) => {
    return itinerary.split('\n').map((line, index) => {
      if (line.trim() === '') return null;
      
      // Check for main title
      if (line.includes('✈️') && line.includes('Trip to')) {
        return (
          <div key={index} className="text-center mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent mb-2">
              {line}
            </h2>
          </div>
        );
      }
      
      // Check for section headers with emojis
      if (line.match(/^[✨☀️📌📝]/)) {
        return (
          <div key={index} className="mt-8 mb-4">
            <h3 className="text-xl font-bold text-white bg-gradient-to-r from-blue-500 to-teal-500 bg-clip-text text-transparent flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center">
                <Star className="w-4 h-4 text-white" />
              </div>
              {line.replace(/^[✨☀️📌📝]\s*/, '')}
            </h3>
          </div>
        );
      }
      
      // Check for day headers (DAY X:)
      if (line.match(/^📌\s*DAY\s*\d+/i)) {
        return (
          <div key={index} className="mt-8 mb-6">
            <div className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-xl p-4 border border-orange-500/30">
              <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                {line.replace(/^📌\s*/, '')}
              </h3>
            </div>
          </div>
        );
      }
      
      // Check for time slots with clock emoji
      if (line.match(/^\s*🕒/)) {
        return (
          <div key={index} className="bg-gradient-to-r from-blue-500/10 to-teal-500/10 rounded-lg p-4 mb-4 border border-blue-500/20">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Clock className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-blue-300 font-semibold text-lg">
                  {line.replace(/^\s*🕒\s*/, '')}
                </p>
              </div>
            </div>
          </div>
        );
      }
      
      // Check for location info
      if (line.match(/^\s*📍/)) {
        return (
          <div key={index} className="ml-11 mb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-orange-400 flex-shrink-0" />
            <p className="text-orange-300 font-medium">
              {line.replace(/^\s*📍\s*Location:\s*/, '')}
            </p>
          </div>
        );
      }
      
      // Check for cost info
      if (line.match(/^\s*💰/)) {
        return (
          <div key={index} className="ml-11 mb-2 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-400 flex-shrink-0" />
            <p className="text-green-300 font-medium">
              {line.replace(/^\s*💰\s*Cost:\s*/, '')}
            </p>
          </div>
        );
      }
      
      // Check for tips
      if (line.match(/^\s*💡/)) {
        return (
          <div key={index} className="ml-11 mb-3 bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/20">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-yellow-200 text-sm">
                {line.replace(/^\s*💡\s*Tip:\s*/, '')}
              </p>
            </div>
          </div>
        );
      }
      
      // Check for transportation tips
      if (line.match(/^\s*🚌/)) {
        return (
          <div key={index} className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Car className="w-5 h-5 text-blue-400" />
              <h4 className="text-lg font-semibold text-blue-300">Transportation</h4>
            </div>
          </div>
        );
      }
      
      // Check for accommodation tips
      if (line.match(/^\s*🏨/)) {
        return (
          <div key={index} className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Hotel className="w-5 h-5 text-purple-400" />
              <h4 className="text-lg font-semibold text-purple-300">Accommodation</h4>
            </div>
          </div>
        );
      }
      
      // Check for general tips
      if (line.match(/^\s*🌏/)) {
        return (
          <div key={index} className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Plane className="w-5 h-5 text-teal-400" />
              <h4 className="text-lg font-semibold text-teal-300">General Tips</h4>
            </div>
          </div>
        );
      }
      
      // Check for bullet points
      if (line.match(/^\s*•/)) {
        return (
          <div key={index} className="ml-8 mb-2 flex items-start gap-3">
            <div className="w-2 h-2 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-gray-200 leading-relaxed">
              {line.replace(/^\s*•\s*/, '')}
            </p>
          </div>
        );
      }
      
      // Check for separator lines
      if (line.match(/^-+$/)) {
        return (
          <div key={index} className="my-6">
            <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          </div>
        );
      }
      
      // Regular content with better spacing
      return (
        <p key={index} className="text-gray-200 mb-3 leading-relaxed ml-11">
          {line.trim()}
        </p>
      );
    }).filter(Boolean);
  };

  const getBudgetLabel = (budget: string) => {
    switch (budget) {
      case 'budget': return 'Budget ($0-50/day)';
      case 'medium': return 'Medium ($50-150/day)';
      case 'luxury': return 'Luxury ($150+/day)';
      default: return budget;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-2xl overflow-hidden">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-600/20 to-teal-600/20 border-b border-white/20 p-8">
          <h1 className="text-4xl font-bold text-white mb-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            {trip.destination}
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Duration</p>
                <p className="text-white font-semibold">{trip.duration} days</p>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Budget</p>
                <p className="text-white font-semibold">{getBudgetLabel(trip.budget).split(' ')[0]}</p>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Interests</p>
                <p className="text-white font-semibold">{trip.interests.length} selected</p>
              </div>
            </div>
          </div>
          
          {/* Interests Tags */}
          <div className="mt-4 flex flex-wrap gap-2">
            {trip.interests.map((interest) => (
              <span
                key={interest}
                className="px-3 py-1 bg-gradient-to-r from-orange-500/20 to-pink-500/20 border border-orange-500/30 text-orange-200 rounded-full text-sm font-medium"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
        
        {/* Content Section */}
        <div className="p-8">
          <div className="space-y-2">
            {formatItinerary(trip.itinerary)}
          </div>
        </div>
      </div>
    </div>
  );
}