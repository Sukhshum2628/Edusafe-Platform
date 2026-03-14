import { useState } from 'react';
import { Plus, ArrowUp, ArrowDown, Trash2, Settings, Info } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// === Task 2: Intent -> Preset Mapping ===
const intentPresets = {
  READ_AND_WAIT: {
    verificationType: 'manual',
    verificationConfig: { minDuration: 20 },
    verificationPrompt: ''
  },
  PACK_ITEMS: {
    verificationType: 'motion',
    verificationConfig: { minDuration: 60, motionThreshold: 1.3 },
    verificationPrompt: ''
  },
  EVACUATE: {
    verificationType: 'displacement',
    verificationConfig: { minDuration: 0, minDistanceMeters: 25 },
    verificationPrompt: ''
  },
  TAKE_COVER: {
    verificationType: 'motion', // Could be stillness, but usually involves getting under desk (movement) then holding
    verificationConfig: { minDuration: 30, motionThreshold: 1.3 },
    verificationPrompt: ''
  },
  WAIT_AT_MUSTER: {
    verificationType: 'stillness', // Maps to manual/stillness logic in backend
    verificationConfig: { minDuration: 60, motionThreshold: 1.2 }, // Low threshold implies stillness
    verificationPrompt: ''
  }
};

// === Task 1 & 2: Descriptions and Previews ===
const intentDescriptions = {
  READ_AND_WAIT: "Ensures the student reads instructions and waits for the required duration.",
  PACK_ITEMS: "Verifies physical activity using motion sensors while the student prepares essential items.",
  EVACUATE: "Verifies real-world movement using GPS and motion sensors.",
  TAKE_COVER: "Verifies stillness and posture consistency after taking cover.",
  WAIT_AT_MUSTER: "Ensures the student remains at the safe location for the required duration."
};

const intentPreviews = {
  READ_AND_WAIT: { sensors: "Time-lock only", method: "Time-based" },
  PACK_ITEMS: { sensors: "Accelerometer, Gyroscope", method: "Behavioral (Motion)" },
  EVACUATE: { sensors: "GPS, Accelerometer", method: "Location-based (Displacement)" },
  TAKE_COVER: { sensors: "Accelerometer, Stillness", method: "Behavioral (Stillness)" },
  WAIT_AT_MUSTER: { sensors: "GPS, Stillness", method: "Location + Time-based" }
};

// === Step Renderer ===
const Step = ({ step, index, onUpdate, onRemove, onMove }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const currentIntent = step.verificationIntent || 'READ_AND_WAIT';

  const handleContentChange = (field, value) => {
    onUpdate(index, { ...step, content: { ...step.content, [field]: value } });
  };

  const handleRootChange = (field, value) => {
    onUpdate(index, { ...step, [field]: value });
  };

  const handleConfigChange = (field, value) => {
    const config = step.verificationConfig || {};
    onUpdate(index, { ...step, verificationConfig: { ...config, [field]: value } });
  };

  // === Task 2: Apply Presets on Intent Change ===
  const handleIntentChange = (newIntent) => {
    const preset = intentPresets[newIntent];
    if (preset) {
      onUpdate(index, {
        ...step,
        verificationIntent: newIntent,
        verificationType: preset.verificationType,
        verificationConfig: { ...step.verificationConfig, ...preset.verificationConfig },
        verificationPrompt: preset.verificationPrompt
      });
    } else {
      onUpdate(index, { ...step, verificationIntent: newIntent });
    }
  };

  const handleQuestionOptionChange = (optIndex, value) => {
    const newOptions = [...(step.content.options || [])];
    newOptions[optIndex] = value;
    handleContentChange('options', newOptions);
  };

  const addQuestionOption = () => {
    const newOptions = [...(step.content.options || []), ''];
    handleContentChange('options', newOptions);
  };
  
  const removeQuestionOption = (optIndex) => {
    const newOptions = (step.content.options || []).filter((_, i) => i !== optIndex);
    handleContentChange('options', newOptions);
  };

  const renderStepContent = () => {
    switch (step.type) {
      case 'info':
        return (
          <div>
            <label className="text-sm font-medium text-gray-600">Instruction for Student</label>
            <textarea
              className="w-full p-2 mt-1 border rounded-md"
              placeholder="e.g. 'Find the nearest Fire Extinguisher and check its gauge.' (Be specific for AI steps!)"
              rows={4}
              value={step.content?.text || ''}
              onChange={(e) => handleContentChange('text', e.target.value)}
            />
          </div>
        );
      case 'question':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Question Text</label>
              <input
                type="text"
                className="w-full p-2 mt-1 border rounded-md"
                placeholder="Enter the question..."
                value={step.content?.q || ''}
                onChange={(e) => handleContentChange('q', e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Options</label>
              <div className="space-y-2 mt-1">
                {(step.content.options || []).map((opt, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <input
                      type="text"
                      className="w-full p-2 border rounded-md"
                      placeholder={`Option ${i + 1}`}
                      value={opt}
                      onChange={(e) => handleQuestionOptionChange(i, e.target.value)}
                    />
                    <button type="button" onClick={() => removeQuestionOption(i)} className="p-1 text-red-500"><Trash2 size={16} /></button>
                  </div>
                ))}
                <button type="button" onClick={addQuestionOption} className="text-sm text-template-primary hover:underline">Add Option</button>
              </div>
            </div>
             <div>
              <label className="text-sm font-medium text-gray-600">Correct Answer</label>
              <select 
                className="w-full p-2 mt-1 border rounded-md"
                value={step.content?.correctIndex ?? ''}
                onChange={(e) => handleContentChange('correctIndex', parseInt(e.target.value, 10))}
              >
                <option value="" disabled>Select correct answer</option>
                {(step.content.options || []).map((opt, i) => (
                   <option key={i} value={i}>{opt || `Option ${i + 1}`}</option>
                ))}
              </select>
            </div>
          </div>
        );
      default:
        return <p className="text-gray-500">Unknown step type.</p>;
    }
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg border">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold font-heading text-lg">Step {index + 1}: <span className="capitalize font-sans font-normal bg-blue-100 text-blue-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-full">{step.type}</span></h3>
        <div className="flex items-center space-x-2">
          <button type="button" onClick={() => onMove(index, 'up')} disabled={index === 0} className="p-1 disabled:opacity-50"><ArrowUp size={18} /></button>
          <button type="button" onClick={() => onMove(index, 'down')} className="p-1 disabled:opacity-50"><ArrowDown size={18} /></button>
          <button type="button" onClick={() => onRemove(index)} className="p-1 text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
        </div>
      </div>
      
      {/* Verification Logic (Only for Info/Action steps) */}
      {step.type === 'info' && (
        <div className="mb-4 p-4 bg-white rounded border border-gray-200 shadow-sm">
           <div className="flex justify-between items-center mb-3">
             <label className="text-sm font-bold text-gray-700">Step Verification</label>
             
             {/* Task 3: Advanced Settings Toggle */}
             <button 
               type="button" 
               onClick={() => setShowAdvanced(!showAdvanced)}
               className={`text-xs flex items-center px-2 py-1 rounded transition-colors ${showAdvanced ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
             >
               <Settings size={14} className="mr-1" />
               {showAdvanced ? 'Hide Advanced' : 'Advanced Settings'}
             </button>
           </div>

           {/* Task 1: Verification Intent Selection */}
           <div className="mb-4">
             <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Verification Action (Intent)</label>
             <select
               value={currentIntent}
               onChange={(e) => handleIntentChange(e.target.value)}
               className="w-full p-2 border rounded-md text-sm bg-gray-50 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none transition-all"
             >
               <option value="READ_AND_WAIT">Read Instruction & Wait (Default)</option>
               <option value="PACK_ITEMS">Pack Items (Motion Verified)</option>
               <option value="EVACUATE">Evacuate to Safety (Movement Verified)</option>
               <option value="TAKE_COVER">Take Cover / Drop & Hold (Stillness Verified)</option>
               <option value="WAIT_AT_MUSTER">Wait at Muster Point (Stillness Verified)</option>
             </select>
             
             {/* Task 1: Intent-Specific Helper Text */}
             <p className="mt-2 text-sm text-gray-600 italic">
               {intentDescriptions[currentIntent]}
             </p>

             {/* Task 4: Helper Text */}
             <p className="flex items-start mt-3 text-xs text-blue-600 bg-blue-50 p-2 rounded">
               <Info size={14} className="mr-1.5 mt-0.5 flex-shrink-0" />
               <span>
                 Recommended values are auto-configured based on disaster safety practices. 
                 {!showAdvanced && <span className="font-semibold ml-1">Settings are locked for safety. Enable Advanced Settings to customize.</span>}
               </span>
             </p>
           </div>

           {/* Task 2: What Will Be Verified Preview */}
           <div className="mt-4 p-3 bg-gray-50 rounded border border-dashed border-gray-300">
             <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">What will be verified?</h4>
             <div className="grid grid-cols-2 gap-4">
               <div>
                 <p className="text-[10px] text-gray-500 uppercase font-bold">Sensors Involved</p>
                 <p className="text-sm text-gray-700">{intentPreviews[currentIntent].sensors}</p>
               </div>
               <div>
                 <p className="text-[10px] text-gray-500 uppercase font-bold">Method</p>
                 <p className="text-sm text-gray-700">{intentPreviews[currentIntent].method}</p>
               </div>
             </div>
           </div>
           
           {/* Task 3: Conditional Rendering for Advanced Settings */}
           {showAdvanced && (
             <div className="animate-fadeIn border-t pt-4 mt-4">
               <label className="text-xs font-bold text-gray-400 uppercase block mb-3">Advanced Sensor Configuration</label>
               
               <div className="flex flex-wrap gap-4 mb-4">
                 <label className="flex items-center text-sm cursor-pointer">
                   <input 
                     type="radio" 
                     name={`verify-${step.id}-${index}`} 
                     checked={step.verificationType === 'manual' || step.verificationType === 'stillness'} 
                     onChange={() => handleRootChange('verificationType', 'manual')}
                     className="mr-2 accent-blue-600"
                   />
                   Manual / Stillness
                 </label>
                 <label className="flex items-center text-sm cursor-pointer">
                   <input 
                     type="radio" 
                     name={`verify-${step.id}-${index}`} 
                     checked={step.verificationType === 'ai_vision'} 
                     onChange={() => handleRootChange('verificationType', 'ai_vision')}
                     className="mr-2 accent-blue-600"
                   />
                   AI Camera Vision
                 </label>
                 <label className="flex items-center text-sm cursor-pointer">
                   <input 
                     type="radio" 
                     name={`verify-${step.id}-${index}`} 
                     checked={step.verificationType === 'motion'} 
                     onChange={() => handleRootChange('verificationType', 'motion')}
                     className="mr-2 accent-blue-600"
                   />
                   Physical Action (Motion Verified)
                 </label>
                 <label className="flex items-center text-sm cursor-pointer">
                   <input 
                     type="radio" 
                     name={`verify-${step.id}-${index}`} 
                     checked={step.verificationType === 'displacement'} 
                     onChange={() => handleRootChange('verificationType', 'displacement')}
                     className="mr-2 accent-blue-600"
                   />
                   Evacuation (Movement Verified)
                 </label>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {/* Duration Config (Universal) */}
                 <div>
                   <label className="text-xs font-semibold text-gray-500 uppercase">Minimum Hold Time (s)</label>
                   <input 
                     type="number" 
                     className="w-full p-2 mt-1 border rounded-md text-sm"
                     placeholder="Seconds student must wait"
                     value={step.verificationConfig?.minDuration || 0}
                     onChange={(e) => handleConfigChange('minDuration', parseInt(e.target.value, 10))}
                   />
                 </div>

                 {/* Motion Config */}
                 {step.verificationType === 'motion' && (
                   <div>
                     <label className="text-xs font-semibold text-gray-500 uppercase">G-Force Threshold</label>
                     <input 
                       type="number" 
                       step="0.1"
                       className="w-full p-2 mt-1 border rounded-md text-sm"
                       placeholder="e.g. 1.5 for moderate movement"
                       value={step.verificationConfig?.motionThreshold || ''}
                       onChange={(e) => handleConfigChange('motionThreshold', parseFloat(e.target.value))}
                     />
                   </div>
                 )}

                 {/* Displacement Config */}
                 {step.verificationType === 'displacement' && (
                   <div>
                     <label className="text-xs font-semibold text-gray-500 uppercase">Min. Movement (meters)</label>
                     <input 
                       type="number" 
                       className="w-full p-2 mt-1 border rounded-md text-sm"
                       placeholder="Distance to travel"
                       value={step.verificationConfig?.minDistanceMeters || ''}
                       onChange={(e) => handleConfigChange('minDistanceMeters', parseInt(e.target.value, 10))}
                     />
                   </div>
                 )}
               </div>

               {step.verificationType === 'ai_vision' && (
                 <div className="mt-4">
                   <label className="text-xs font-semibold text-gray-500 uppercase">AI Prompt (What to look for?)</label>
                   <input 
                     type="text" 
                     className="w-full p-2 mt-1 border rounded-md text-sm"
                     placeholder="e.g. 'Is there a fire extinguisher in the frame?'"
                     value={step.verificationPrompt || ''}
                     onChange={(e) => handleRootChange('verificationPrompt', e.target.value)}
                   />
                   <p className="text-xs text-gray-400 mt-1">This prompt tells the AI what to verify in the student's photo.</p>
                 </div>
               )}
             </div>
           )}
        </div>
      )}

      {renderStepContent()}
    </div>
  );
};

export default function StepEditor({ steps, setSteps }) {

  const addStep = (type) => {
    // Task 1: Default Intent
    const defaultIntent = 'READ_AND_WAIT';
    const defaultPreset = intentPresets[defaultIntent];

    const baseContent: any = { 
      id: uuidv4(), 
      type, 
      verificationIntent: defaultIntent, // UI State
      verificationType: defaultPreset.verificationType, // Backend Map
      verificationPrompt: '',
      verificationConfig: {
        ...defaultPreset.verificationConfig,
        challengeText: false
      }
    };
    switch (type) {
      case 'info':
        baseContent.content = { text: '' };
        break;
      case 'question':
        baseContent.content = { q: '', options: ['', ''], correctIndex: 0 };
        break;
      default:
        baseContent.content = {};
    }
    setSteps([...steps, baseContent]);
  };

  const removeStep = (index) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const updateStep = (index, updatedStep) => {
    const newSteps = [...steps];
    newSteps[index] = updatedStep;
    setSteps(newSteps);
  };

  const moveStep = (index, direction) => {
    const newSteps = [...steps];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= steps.length) return;
    [newSteps[index], newSteps[newIndex]] = [newSteps[newIndex], newSteps[index]]; // Swap
    setSteps(newSteps);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold font-heading mb-4">Drill Steps</h2>
      <div className="space-y-4">
        {steps.map((step, index) => (
          <Step 
            key={`${step.id}-${index}`} 
            step={step} 
            index={index} 
            onRemove={removeStep}
            onMove={moveStep}
            onUpdate={updateStep}
          />
        ))}
        {steps.length === 0 && (
          <div className="p-8 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
            <p>This drill has no steps. Add one to get started.</p>
          </div>
        )}
      </div>
      <div className="mt-6 flex items-center space-x-4">
        <button
          type="button"
          onClick={() => addStep('info')}
          className="bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors flex items-center"
        >
          <Plus size={18} className="mr-2" /> Add Info Step
        </button>
        <button
          type="button"
          onClick={() => addStep('question')}
          className="bg-blue-200 text-blue-800 py-2 px-4 rounded-md hover:bg-blue-300 transition-colors flex items-center"
        >
          <Plus size={18} className="mr-2" /> Add Question Step
        </button>
      </div>
    </div>
  );
}
