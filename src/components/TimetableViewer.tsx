import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Download, 
  Plus, 
  Trash2,
  Users,
  BookOpen,
  MapPin,
  Coffee,
  Zap
} from 'lucide-react';
import { useSupabaseData } from '../hooks/useSupabaseData';
import { supabase } from '../lib/supabase';
import { Timetable } from '../types';
import { exportTimetableToPDF, exportTimetableToExcel } from '../utils/exportUtils';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Alert from './Alert';
import { generateTimetableWithAI } from '../services/geminiService';

const TimetableViewer: React.FC = () => {
  const { subjects, faculty, classrooms, batches, timetables, breaks, refreshData, loading: dataLoading } = useSupabaseData();
  const { user, isDemoUser } = useAuth();
  const { theme } = useTheme();
  const [selectedSemester, setSelectedSemester] = useState('5');
  const [currentTimetable, setCurrentTimetable] = useState<Timetable | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; title: string; message: string } | null>(null);

  useEffect(() => {
    const latestTimetableForSemester = timetables
      .filter(t => t.semester.toString() === selectedSemester)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    
    setCurrentTimetable(latestTimetableForSemester || null);
  }, [timetables, selectedSemester]);

  const timeSlots = [
    '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '12:00 - 13:00',
    '13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00'
  ];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const generateTimetable = async () => {
    setIsGenerating(true);
    setAlertInfo(null);

    if (!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'YOUR_API_KEY') {
      setAlertInfo({ type: 'error', title: 'Configuration Error', message: 'Gemini API key is not configured. Please add it to your .env file.' });
      setIsGenerating(false);
      return;
    }

    if (!user) {
      setAlertInfo({ type: 'error', title: 'Authentication Error', message: 'You must be logged in to generate a timetable.' });
      setIsGenerating(false);
      return;
    }

    const prerequisites = [
      { condition: classrooms.length === 0, message: 'No classrooms found. Please add classrooms first.' },
      { condition: subjects.length === 0, message: 'No subjects found. Please add subjects first.' },
      { condition: faculty.length === 0, message: 'No faculty found. Please add faculty first.' },
      { condition: batches.length === 0, message: 'No batches found. Please add batches first.' },
    ];

    for (const prereq of prerequisites) {
      if (prereq.condition) {
        setAlertInfo({ type: 'warning', title: 'Missing Data', message: prereq.message });
        setIsGenerating(false);
        return;
      }
    }

    const targetBatch = batches.find(b => b.semester.toString() === selectedSemester);
    if (!targetBatch) {
      setAlertInfo({ type: 'warning', title: 'Missing Data', message: `No student batch found for Semester ${selectedSemester}. Please create one first.` });
      setIsGenerating(false);
      return;
    }

    const batchSubjects = subjects.filter(s => targetBatch.subjects.includes(s.id));
    if (batchSubjects.length === 0) {
        setAlertInfo({ type: 'warning', title: 'Missing Data', message: `The selected batch (${targetBatch.name}) is not enrolled in any subjects.` });
        setIsGenerating(false);
        return;
    }
    
    try {
      const generatedSlots = await generateTimetableWithAI(
        targetBatch,
        batchSubjects,
        faculty,
        classrooms,
        breaks,
        days,
        timeSlots
      );

      if (!generatedSlots || generatedSlots.length === 0) {
        throw new Error('The AI model returned an empty or invalid schedule.');
      }
      
      const { data: timetableData, error: timetableError } = await supabase
        .from('timetables')
        .insert([{ name: `Semester ${selectedSemester} Timetable - ${new Date().toLocaleDateString()}`, semester: selectedSemester, status: 'draft', user_id: user.id }])
        .select().single();

      if (timetableError) throw timetableError;

      const finalClassSlots = generatedSlots.map(slot => ({
        ...slot,
        timetable_id: timetableData.id,
        user_id: user.id,
        batch_id: targetBatch.id,
        is_break: false,
      }));

      const userBreaks = breaks.filter(b => b.user_id === user.id);
      const finalBreakSlots = userBreaks.flatMap(breakItem => 
        breakItem.days.map(day => ({
            day,
            start_time: breakItem.start_time,
            end_time: breakItem.end_time,
            is_break: true,
            break_name: breakItem.name,
            timetable_id: timetableData.id,
            user_id: user.id,
            batch_id: targetBatch.id
        }))
      );
      
      const allSlotsToInsert = [...finalClassSlots, ...finalBreakSlots];
      const { error: slotsError } = await supabase.from('time_slots').insert(allSlotsToInsert);

      if (slotsError) {
        await supabase.from('timetables').delete().eq('id', timetableData.id); // Rollback
        throw slotsError;
      }

      setAlertInfo({ type: 'success', title: 'Success!', message: 'A new AI-powered timetable has been generated successfully.' });
      await refreshData();
      
    } catch (error: any) {
      console.error('Error generating timetable:', error);
      setAlertInfo({ type: 'error', title: 'Generation Failed', message: `An error occurred: ${error.message}. Please check the console for details.` });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteTimetable = async (timetableId: string) => {
    if (window.confirm('Are you sure you want to delete this timetable? This action cannot be undone.')) {
      try {
        const { error } = await supabase.from('timetables').delete().eq('id', timetableId);
        if (error) throw error;
        setAlertInfo({ type: 'success', title: 'Success!', message: 'The timetable has been deleted.' });
        setCurrentTimetable(null);
        await refreshData();
      } catch (error: any) {
        console.error('Error deleting timetable:', error);
        setAlertInfo({ type: 'error', title: 'Deletion Failed', message: `An error occurred: ${error.message}` });
      }
    }
  };

  const getTimetableSlot = (day: string, time: string) => {
    if (!currentTimetable) return null;
    const [startTime] = time.split(' - ');
    return currentTimetable.timeSlots.find(slot => slot.day === day && slot.startTime === `${startTime}:00`);
  };

  const exportToPDF = () => currentTimetable && exportTimetableToPDF(currentTimetable);
  const exportToExcel = () => currentTimetable && exportTimetableToExcel(currentTimetable);

  return (
    <div className={`p-4 md:p-6 space-y-4 md:space-y-6 transition-colors duration-200 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {alertInfo && (
        <Alert
          type={alertInfo.type}
          title={alertInfo.title}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`rounded-lg shadow-sm p-4 md:p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className={`text-2xl md:text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Timetable Management</h1>
            <p className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Generate and manage optimized class schedules with AI</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)} className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>
              {[...Array(8)].map((_, i) => (<option key={i+1} value={i+1}>Semester {i+1}</option>))}
            </select>
            <button onClick={generateTimetable} disabled={isGenerating || dataLoading} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2 transition-colors">
              <Zap className="h-4 w-4" />
              <span>{isGenerating ? 'Generating...' : 'Generate with AI'}</span>
            </button>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={`rounded-lg shadow-sm p-4 md:p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <h2 className={`text-lg md:text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Data Status</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`text-center p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{classrooms.length}</div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Classrooms</div>
          </div>
          <div className={`text-center p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{subjects.length}</div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Subjects</div>
          </div>
          <div className={`text-center p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{faculty.length}</div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Faculty</div>
          </div>
          <div className={`text-center p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{batches.length}</div>
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Batches</div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className={`rounded-lg shadow-sm p-4 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
             <span className={`font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {currentTimetable ? currentTimetable.name : `No timetable for Semester ${selectedSemester}`}
             </span>
             {currentTimetable && (<span className={`px-2 py-1 text-xs font-semibold rounded-full ${currentTimetable.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{currentTimetable.status}</span>)}
          </div>
          {currentTimetable && (
            <div className="flex items-center space-x-2">
              <button onClick={exportToPDF} className="flex items-center space-x-2 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"><Download className="h-4 w-4" /><span>PDF</span></button>
              <button onClick={exportToExcel} className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"><Download className="h-4 w-4" /><span>Excel</span></button>
              <button onClick={() => handleDeleteTimetable(currentTimetable.id)} className="flex items-center space-x-2 px-3 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm"><Trash2 className="h-4 w-4" /><span>Delete</span></button>
            </div>
          )}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className={`rounded-lg shadow-sm overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        {currentTimetable ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={`${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <tr>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Time</th>
                  {days.map((day) => (<th key={day} className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>{day}</th>))}
                </tr>
              </thead>
              <tbody className={`divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {timeSlots.map((time) => (
                  <tr key={time} className={`hover:${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{time}</td>
                    {days.map((day) => {
                      const slot = getTimetableSlot(day, time);
                      return (
                        <td key={`${day}-${time}`} className="px-6 py-4 align-top">
                          {slot ? (
                            <div className={`border rounded-lg p-3 min-h-[100px] text-xs ${slot.is_break ? (theme === 'dark' ? 'bg-yellow-900/40 border-yellow-700/40' : 'bg-yellow-50 border-yellow-200') : (theme === 'dark' ? 'bg-blue-900/40 border-blue-700/40' : 'bg-blue-50 border-blue-200')}`}>
                              {slot.is_break ? (
                                <div className={`${theme === 'dark' ? 'text-yellow-200' : 'text-yellow-900'}`}>
                                  <div className="font-bold mb-1 flex items-center"><Coffee className="h-3 w-3 mr-1.5 flex-shrink-0" />{slot.break_name || 'Break'}</div>
                                </div>
                              ) : (
                                <>
                                  <div className={`font-bold mb-1 ${theme === 'dark' ? 'text-blue-200' : 'text-blue-900'}`}>{slot.subject?.name || 'Unknown Subject'}</div>
                                  <div className={`${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'} space-y-1`}>
                                    <div className="flex items-center"><Users className="h-3 w-3 mr-1.5 flex-shrink-0" /><span className="truncate">{slot.faculty?.name || 'Unknown Faculty'}</span></div>
                                    <div className="flex items-center"><MapPin className="h-3 w-3 mr-1.5 flex-shrink-0" />{slot.classroom?.name || 'Unknown Classroom'}</div>
                                    <div className="flex items-center"><BookOpen className="h-3 w-3 mr-1.5 flex-shrink-0" /><span className="truncate">{slot.batch?.name || 'Unknown Batch'}</span></div>
                                  </div>
                                </>
                              )}
                            </div>
                          ) : (<div className="h-[100px]"></div>)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className={`text-lg font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>No Timetable Found</h3>
            <p className={`text-sm md:text-base mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Click "Generate with AI" to create an optimized schedule for Semester {selectedSemester}</p>
            <button onClick={generateTimetable} disabled={isGenerating || dataLoading} className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2 mx-auto transition-colors">
              <Zap className="h-5 w-5" />
              <span>{isGenerating ? 'Generating...' : 'Generate with AI'}</span>
            </button>
          </div>
        )}
      </motion.div>

      {isGenerating && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`rounded-lg p-8 max-w-md mx-4 text-center ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h3 className={`text-lg font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Generating Timetable...</h3>
            <p className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Contacting Gemini AI for an optimized schedule. This may take a moment.</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default TimetableViewer;
