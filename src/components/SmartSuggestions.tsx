import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Users, MapPin, CheckCircle, BrainCircuit } from 'lucide-react';
import { Faculty, Timetable, Classroom, Batch } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface SmartSuggestionsProps {
  faculty: Faculty[];
  timetables: Timetable[];
  classrooms: Classroom[];
  batches: Batch[];
}

interface Suggestion {
  type: 'warning' | 'info';
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  path?: string;
}

const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({ faculty, timetables, classrooms, batches }) => {
  const { theme } = useTheme();
  const navigate = useNavigate();

  const suggestions = useMemo(() => {
    const newSuggestions: Suggestion[] = [];
    if (!timetables.length || !faculty.length) return [];

    const facultyMap = new Map(faculty.map(f => [f.id, f]));
    const classroomMap = new Map(classrooms.map(c => [c.id, c]));
    const batchMap = new Map(batches.map(b => [b.id, b]));

    // --- Analysis ---
    const facultyHours: { [key: string]: number } = {};
    const facultyBookings = new Set<string>();
    const classroomBookings = new Set<string>();

    for (const timetable of timetables) {
      for (const slot of timetable.timeSlots) {
        if (slot.is_break || !slot.faculty || !slot.classroom || !slot.batch) continue;

        const facultyMember = facultyMap.get(slot.faculty.id);
        const classroom = classroomMap.get(slot.classroom.id);
        const batch = batchMap.get(slot.batch.id);

        if (!facultyMember || !classroom || !batch) continue;

        // 1. Faculty hours
        facultyHours[facultyMember.id] = (facultyHours[facultyMember.id] || 0) + 1;

        // 2. Double bookings
        const facultyBookingKey = `${slot.day}-${slot.startTime}-${facultyMember.id}`;
        if (facultyBookings.has(facultyBookingKey)) {
          newSuggestions.push({
            type: 'warning',
            title: 'Faculty Double Booked',
            description: `${facultyMember.name} is scheduled for multiple classes at ${slot.startTime} on ${slot.day}.`,
            icon: Users,
            color: 'text-red-500',
            path: '/app/faculty'
          });
        }
        facultyBookings.add(facultyBookingKey);

        const classroomBookingKey = `${slot.day}-${slot.startTime}-${classroom.id}`;
        if (classroomBookings.has(classroomBookingKey)) {
          newSuggestions.push({
            type: 'warning',
            title: 'Classroom Double Booked',
            description: `Room ${classroom.name} is scheduled for multiple classes at ${slot.startTime} on ${slot.day}.`,
            icon: MapPin,
            color: 'text-red-500',
            path: '/app/classrooms'
          });
        }
        classroomBookings.add(classroomBookingKey);
        
        // 3. Capacity Mismatch
        if (batch.strength > classroom.capacity) {
            newSuggestions.push({
                type: 'warning',
                title: 'Capacity Mismatch',
                description: `Batch '${batch.name}' (${batch.strength} students) exceeds capacity of '${classroom.name}' (${classroom.capacity}).`,
                icon: AlertTriangle,
                color: 'text-orange-500',
                path: '/app/batches'
            });
        }
      }
    }

    // Check faculty overload after counting all hours
    for (const facultyId in facultyHours) {
      const member = facultyMap.get(facultyId);
      if (member && facultyHours[facultyId] > member.maxHoursPerWeek) {
        newSuggestions.push({
          type: 'warning',
          title: 'Faculty Overload',
          description: `${member.name} is scheduled for ${facultyHours[facultyId]} hours, exceeding their max of ${member.maxHoursPerWeek}.`,
          icon: Users,
          color: 'text-orange-500',
          path: '/app/faculty'
        });
      }
    }
    
    // Remove duplicate suggestions
    const uniqueSuggestions = Array.from(new Map(newSuggestions.map(item => [item.description, item])).values());

    return uniqueSuggestions;
  }, [faculty, timetables, classrooms, batches]);

  const handleCardClick = (path?: string) => {
    if (path) {
      navigate(path);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={`rounded-lg shadow-sm p-4 md:p-6 ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}
    >
      <div className="flex items-center mb-4">
        <BrainCircuit className={`h-6 w-6 mr-3 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
        <h2 className={`text-lg md:text-xl font-bold ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>Smart Suggestions</h2>
      </div>

      {suggestions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suggestions.slice(0, 3).map((suggestion, index) => {
            const Icon = suggestion.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleCardClick(suggestion.path)}
                className={`p-4 rounded-lg flex items-start space-x-4 transition-all ${suggestion.path ? 'cursor-pointer' : ''} ${
                  theme === 'dark' ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className={`flex-shrink-0 mt-1 ${suggestion.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className={`font-semibold text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{suggestion.title}</h3>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{suggestion.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-6">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
          <h3 className={`text-md font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>System Optimized</h3>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No potential issues or clashes detected in the current data.</p>
        </div>
      )}
    </motion.div>
  );
};

export default SmartSuggestions;
