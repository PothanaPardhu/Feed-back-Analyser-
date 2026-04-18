import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft, GripVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

// --- Sub-Component: Draggable Question Card ---
const SortableQuestion = ({ id, q, index, handleQuestionChange, removeQuestion }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative group mb-4 transition-all hover:border-primary-200"
    >
      <div className="flex gap-4">
        {/* Drag Handle (Grip Icon) */}
        <div 
          {...attributes} 
          {...listeners} 
          className="mt-4 cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 p-1"
          title="Drag to reorder"
        >
          <GripVertical size={24} />
        </div>

        {/* Inputs */}
        <div className="flex-1 space-y-4">
          <Input 
            label={`Question ${index + 1}`}
            placeholder="What do you want to ask?"
            value={q.text}
            onChange={(e) => handleQuestionChange(index, 'text', e.target.value)}
          />
          
          <div className="flex flex-wrap items-center gap-4">
            <select
              value={q.type}
              onChange={(e) => handleQuestionChange(index, 'type', e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium text-slate-700 outline-none focus:border-primary-500 hover:bg-slate-100 transition-colors"
            >
              <option value="text">Text Response</option>
              <option value="rating">Star Rating (1-5)</option>
              <option value="multiple_choice">Yes / No</option>
            </select>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={q.required}
                onChange={(e) => handleQuestionChange(index, 'required', e.target.checked)}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm text-slate-600 font-medium">Required</span>
            </label>
          </div>
        </div>

        {/* Delete Button */}
        <button 
          onClick={() => removeQuestion(index)}
          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg h-fit transition-colors mt-2"
          title="Delete Question"
        >
          <Trash2 size={20} />
        </button>
      </div>
    </div>
  );
};

// --- Main Form Builder Component ---
const CreateForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // We MUST use unique IDs (like 'q-123') for Drag and Drop to work correctly
  const [questions, setQuestions] = useState([
    { id: 'q-initial', text: 'How would you rate your experience?', type: 'rating', required: true }
  ]);

  // Configure sensors (Mouse and Keyboard support)
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Logic to reorder array when drag ends
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setQuestions((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const addQuestion = () => {
    // Generate a temporary ID for the frontend UI
    const newId = `q-${Date.now()}`;
    setQuestions([...questions, { id: newId, text: '', type: 'text', required: true }]);
  };

  const removeQuestion = (index) => {
    const newQuestions = questions.filter((_, i) => i !== index);
    setQuestions(newQuestions);
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  };

  const handleSubmit = async () => {
    if (!title) return toast.error("Please add a form title");
    setLoading(true);
    try {
      // CLEANUP: We must remove the 'id' field before sending to Backend, 
      // because MongoDB generates its own '_id'.
      const cleanQuestions = questions.map(({ id, ...rest }) => rest);
      
      await api.post('/forms', { title, description, questions: cleanQuestions });
      toast.success("Form created successfully!");
      navigate('/dashboard/forms');
    } catch (error) {
      toast.error("Failed to create form");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft size={24} className="text-slate-600" />
        </button>
        <h1 className="text-3xl font-bold text-slate-900">Create New Form</h1>
      </div>

      {/* Form Details Card */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
        <Input 
          label="Form Title" 
          placeholder="e.g., Course Evaluation" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
        />
        <div>
          <label className="text-sm font-semibold text-slate-700 ml-1">Description</label>
          <textarea
            className="w-full mt-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl p-4 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all font-medium placeholder:text-slate-400 h-24 resize-none"
            placeholder="Describe the purpose of this feedback form..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      {/* Draggable Questions Area */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800 ml-1 flex items-center justify-between">
          Questions
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
            Drag to reorder
          </span>
        </h2>
        
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={questions.map(q => q.id)} strategy={verticalListSortingStrategy}>
            {questions.map((q, index) => (
              <SortableQuestion 
                key={q.id} 
                id={q.id}
                q={q} 
                index={index} 
                handleQuestionChange={handleQuestionChange} 
                removeQuestion={removeQuestion} 
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center gap-4">
        <Button onClick={addQuestion} variant="outline" className="w-auto">
          <Plus size={20} /> Add Question
        </Button>
        <div className="flex-1"></div>
        <div className="w-40">
          <Button onClick={handleSubmit} isLoading={loading}>
            <Save size={20} /> Publish Form
          </Button>
        </div>
      </div>

    </div>
  );
};

export default CreateForm;