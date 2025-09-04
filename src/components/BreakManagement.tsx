import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Plus, Trash2, Coffee, Calendar as CalendarIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Alert from './Alert';

interface Break {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  days: string[];
  user_id: string;
}

const BreakManagement: React.FC = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [breaks, setBreaks] = useState<Break[]>([]);
  const [loading, setLoading] = useState(true);
  const [newBreak, setNewBreak] = useState({
    name: 'Lunch Break',
    start_time: '12:00',
    end_time: '13:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  });
  const [alertInfo, setAlertInfo] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; title: string; message: string } | null>(null);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    fetchBreaks();
  }, []);

  const fetchBreaks = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('breaks')
        .select('*')
        .eq('user_id', user.id)
        .order('start_time');
      
      if (error) {
        if (error.code === 'PGRST205') {
          console.warn("The 'breaks' table was not found. This is expected if migrations haven't run.");
          setBreaks([]);
        } else {
          throw error;
        }
      } else {
        setBreaks(data || []);
      }
    } catch (error) {
      console.error('Error fetching breaks:', error);
    } finally {
      setLoading(false);
    }
  };

  const addBreak = async () => {
    if (!user || !newBreak.name.trim()) return;
    
    try {
      const { data, error } = await supabase
        .from('breaks')
        .insert([{ ...newBreak, user_id: user.id }])
        .select()
        .single();
      
      if (error) {
        if (error.code === 'PGRST205') {
          setAlertInfo({
            type: 'error',
            title: 'Database Error',
            message: "The 'breaks' table was not found. Please run the database migrations in your Supabase project dashboard to enable this feature."
          });
        } else {
          throw error;
        }
        return;
      }
      
      setBreaks([...breaks, data]);
      setNewBreak({ name: 'Recess', start_time: '15:00', end_time: '15:15', days: daysOfWeek });
      setAlertInfo({ type: 'success', title: 'Success!', message: 'The new break has been added.' });
    } catch (error) {
      console.error('Error adding break:', error);
      setAlertInfo({ type: 'error', title: 'Operation Failed', message: 'Failed to add break. Please try again.' });
    }
  };

  const deleteBreak = async (breakId: string) => {
    if (!window.confirm('Are you sure you want to delete this break?')) return;
    
    try {
      const { error } = await supabase.from('breaks').delete().eq('id', breakId);
      if (error) throw error;
      setBreaks(breaks.filter(b => b.id !== breakId));
      setAlertInfo({ type: 'success', title: 'Success!', message: 'The break has been deleted.' });
    } catch (error) {
      console.error('Error deleting break:', error);
      setAlertInfo({ type: 'error', title: 'Operation Failed', message: 'Failed to delete break. Please try again.' });
    }
  };

  const toggleDay = (day: string) => {
    setNewBreak(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day]
    }));
  };

  const calculateDuration = (start: string, end: string) => {
    const startDate = new Date(`1970-01-01T${start}:00`);
    const endDate = new Date(`1970-01-01T${end}:00`);
    let diff = endDate.getTime() - startDate.getTime();
    if (diff < 0) diff += 24 * 60 * 60 * 1000;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {alertInfo && (
        <Alert
          type={alertInfo.type}
          title={alertInfo.title}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Break Management</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Configure break and recess times for your timetables.</p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md"
      >
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Add New Break</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Break Name</label>
            <input type="text" value={newBreak.name} onChange={(e) => setNewBreak({ ...newBreak, name: e.target.value })} placeholder="e.g., Lunch Break" className="w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Start Time</label>
            <input type="time" value={newBreak.start_time} onChange={(e) => setNewBreak({ ...newBreak, start_time: e.target.value })} className="w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">End Time</label>
            <input type="time" value={newBreak.end_time} onChange={(e) => setNewBreak({ ...newBreak, end_time: e.target.value })} className="w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-blue-500" />
          </div>
          <button onClick={addBreak} className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2 transition-colors h-10">
            <Plus className="h-5 w-5" />
            <span>Add Break</span>
          </button>
        </div>
        <div className="mt-4">
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Applicable Days</label>
            <div className="flex flex-wrap gap-2">
              {daysOfWeek.map(day => (
                <button key={day} onClick={() => toggleDay(day)} className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${newBreak.days.includes(day) ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'}`}>
                  {day}
                </button>
              ))}
            </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Scheduled Breaks</h2>
        {breaks.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <Coffee className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">No Breaks Configured</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Add a break using the form above to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {breaks.map((breakItem, index) => (
              <motion.div 
                key={breakItem.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex flex-col"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-gray-800 dark:text-white">{breakItem.name}</h3>
                  <button onClick={() => deleteBreak(breakItem.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-300 mb-3">
                  <span className="flex items-center text-sm"><Clock className="h-4 w-4 mr-1.5"/>{breakItem.start_time} - {breakItem.end_time}</span>
                  <span className="flex items-center text-sm"><CalendarIcon className="h-4 w-4 mr-1.5"/>{calculateDuration(breakItem.start_time, breakItem.end_time)}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {breakItem.days.map(day => (
                    <span key={day} className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200">{day.slice(0,3)}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default BreakManagement;
