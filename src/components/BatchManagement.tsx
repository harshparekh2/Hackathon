import React, { useState } from 'react';
import { GraduationCap, Users, BookOpen, Building } from 'lucide-react';
import { useSupabaseData } from '../hooks/useSupabaseData';
import { supabase } from '../lib/supabase';
import { Batch } from '../types';
import DataManagement from './DataManagement';
import Modal from './Modal';
import BatchForm from './BatchForm';
import Alert from './Alert';

const BatchManagement: React.FC = () => {
  const { batches, subjects, refreshData } = useSupabaseData();
  const [showModal, setShowModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [alertInfo, setAlertInfo] = useState<{ type: 'success' | 'error'; title: string; message: string } | null>(null);

  const columns = [
    {
      key: 'name',
      label: 'Batch Name',
      render: (batch: Batch) => (
        <div className="flex items-center">
          <GraduationCap className="h-4 w-4 text-gray-400 mr-2" />
          <span className="font-medium">{batch.name}</span>
        </div>
      )
    },
    {
      key: 'semester',
      label: 'Semester',
      render: (batch: Batch) => (
        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
          Semester {batch.semester}
        </span>
      )
    },
    {
      key: 'department',
      label: 'Department',
      render: (batch: Batch) => (
        <div className="flex items-center">
          <Building className="h-4 w-4 text-gray-400 mr-2" />
          <span>{batch.department}</span>
        </div>
      )
    },
    {
      key: 'strength',
      label: 'Student Count',
      render: (batch: Batch) => (
        <div className="flex items-center">
          <Users className="h-4 w-4 text-gray-400 mr-2" />
          <span>{batch.strength} students</span>
        </div>
      )
    },
    {
      key: 'subjects',
      label: 'Subjects',
      render: (batch: Batch) => (
        <div className="flex items-center">
          <BookOpen className="h-4 w-4 text-gray-400 mr-2" />
          <span>{batch.subjects.length} subjects</span>
        </div>
      )
    }
  ];

  const handleAdd = () => {
    setEditingBatch(null);
    setShowModal(true);
  };

  const handleEdit = (batch: Batch) => {
    setEditingBatch(batch);
    setShowModal(true);
  };

  const handleDelete = async (batch: Batch) => {
    if (window.confirm(`Are you sure you want to delete ${batch.name}?`)) {
      try {
        const { error } = await supabase
          .from('batches')
          .delete()
          .eq('id', batch.id);
        
        if (error) throw error;
        setAlertInfo({ type: 'success', title: 'Success', message: `Batch '${batch.name}' has been deleted.` });
        await refreshData();
      } catch (error) {
        console.error('Error deleting batch:', error);
        setAlertInfo({ type: 'error', title: 'Error', message: 'Failed to delete batch. Please try again.' });
      }
    }
  };

  const handleSave = async (data: any) => {
    try {
      if (editingBatch) {
        const { error } = await supabase.from('batches').update(data).eq('id', editingBatch.id);
        if (error) throw error;
        setAlertInfo({ type: 'success', title: 'Update Successful', message: `Batch '${data.name}' has been updated.` });
      } else {
        const { error } = await supabase.from('batches').insert([data]);
        if (error) throw error;
        setAlertInfo({ type: 'success', title: 'Creation Successful', message: `Batch '${data.name}' has been created.` });
      }
      setShowModal(false);
      await refreshData();
    } catch (error) {
      console.error('Error saving batch:', error);
      setAlertInfo({ type: 'error', title: 'Save Failed', message: 'An error occurred while saving the batch. Please try again.' });
    }
  };

  const handleCancel = () => {
    setShowModal(false);
  };

  return (
    <div className="p-6 space-y-6">
      {alertInfo && (
        <Alert
          type={alertInfo.type}
          title={alertInfo.title}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}
      <DataManagement
        title="Batch Management"
        description="Manage student batches, their assignments, and subject enrollments"
        data={batches}
        columns={columns}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchFields={['name', 'department']}
      />

      <Modal
        isOpen={showModal}
        onClose={handleCancel}
        title={editingBatch ? 'Edit Batch' : 'Add New Batch'}
        size="lg"
      >
        <BatchForm
          batch={editingBatch || undefined}
          allSubjects={subjects}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </Modal>
    </div>
  );
};

export default BatchManagement;
