
import React, { useState, useMemo, useEffect } from 'react';
import { XIcon } from './icons/XIcon';
import { HeartPulseIcon } from './icons/HeartPulseIcon';
import CustomSelect from './CustomSelect';
import CustomNumberInput from './CustomNumberInput';

interface HealthMeterProps {
  isOpen: boolean;
  onClose: () => void;
}

type UnitSystem = 'metric' | 'imperial';
type Gender = 'male' | 'female';
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra';
type MacroGoal = 'loss' | 'mild_loss' | 'maintain' | 'mild_gain' | 'gain';
type MacroDiet = 'balanced' | 'low_carb' | 'low_fat' | 'high_protein';
type ActiveTab = 'bmi' | 'bodyfat' | 'bmr' | 'tdee' | 'macros' | 'water';

const activityLevels: Record<ActivityLevel, { name: string; multiplier: number; description: string }> = {
  sedentary: { name: 'Sedentary', multiplier: 1.2, description: 'Little or no exercise' },
  light: { name: 'Lightly Active', multiplier: 1.375, description: 'Light exercise 1-3 days/week' },
  moderate: { name: 'Moderately Active', multiplier: 1.55, description: 'Moderate exercise 3-5 days/week' },
  very: { name: 'Very Active', multiplier: 1.725, description: 'Hard exercise 6-7 days/week' },
  extra: { name: 'Extra Active', multiplier: 1.9, description: 'Very hard exercise & physical job' },
};

const macroGoals: Record<MacroGoal, { name: string; calorieMod: number }> = {
    loss: { name: 'Weight Loss (1lb/wk)', calorieMod: -500 },
    mild_loss: { name: 'Mild Loss (0.5lb/wk)', calorieMod: -250 },
    maintain: { name: 'Maintain Weight', calorieMod: 0 },
    mild_gain: { name: 'Mild Gain (0.5lb/wk)', calorieMod: 250 },
    gain: { name: 'Gain Muscle (1lb/wk)', calorieMod: 500 },
};

const macroDiets: Record<MacroDiet, { name: string; p: number; c: number; f: number }> = {
    balanced: { name: 'Balanced', p: 0.30, c: 0.40, f: 0.30 },
    low_carb: { name: 'Low Carb', p: 0.40, c: 0.20, f: 0.40 },
    low_fat: { name: 'Low Fat', p: 0.30, c: 0.50, f: 0.20 },
    high_protein: { name: 'High Protein', p: 0.40, c: 0.30, f: 0.30 },
};

const BMICategory = ({ bmi }: { bmi: number | null }) => {
    if (bmi === null) return null;
    let category = '';
    let colorClass = '';

    if (bmi < 18.5) {
        category = 'Underweight';
        colorClass = 'text-blue-500';
    } else if (bmi >= 18.5 && bmi < 25) {
        category = 'Normal weight';
        colorClass = 'text-emerald-600';
    } else if (bmi >= 25 && bmi < 30) {
        category = 'Overweight';
        colorClass = 'text-amber-500';
    } else {
        category = 'Obese';
        colorClass = 'text-red-500';
    }
    return <span className={`font-bold ${colorClass}`}>{category}</span>;
};

const TabButton: React.FC<{ tab: ActiveTab; label: string; activeTab: ActiveTab; onClick: (tab: ActiveTab) => void;}> = ({ tab, label, activeTab, onClick }) => (
    <button
      onClick={() => onClick(tab)}
      className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-colors flex-shrink-0 ${
        activeTab === tab 
        ? 'bg-emerald-600 text-white shadow-sm' 
        : 'text-stone-600 hover:bg-stone-200'
      }`}
    >
      {label}
    </button>
);

const HealthMeter: React.FC<HealthMeterProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('bmi');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('imperial');
  
  // Shared state for calculators
  const [age, setAge] = useState<string>('30');
  const [gender, setGender] = useState<Gender>('female');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('light');
  
  // Imperial Units State
  const [heightFt, setHeightFt] = useState<string>('5');
  const [heightIn, setHeightIn] = useState<string>('5');
  const [weightLbs, setWeightLbs] = useState<string>('150');
  const [neckIn, setNeckIn] = useState<string>('13');
  const [waistIn, setWaistIn] = useState<string>('30');
  const [hipIn, setHipIn] = useState<string>('38');

  // Metric Units State
  const [heightCm, setHeightCm] = useState<string>('165');
  const [weightKg, setWeightKg] = useState<string>('68');
  const [neckCm, setNeckCm] = useState<string>('33');
  const [waistCm, setWaistCm] = useState<string>('76');
  const [hipCm, setHipCm] = useState<string>('97');
  
  // Macro calculator state
  const [macroGoal, setMacroGoal] = useState<MacroGoal>('maintain');
  const [macroDiet, setMacroDiet] = useState<MacroDiet>('balanced');

  // Effect to handle body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Derived values for calculation
  const { heightCmCalc, weightKgCalc, neckCmCalc, waistCmCalc, hipCmCalc } = useMemo(() => {
    if (unitSystem === 'imperial') {
      const ft = parseFloat(heightFt) || 0;
      const inch = parseFloat(heightIn) || 0;
      const totalInches = ft * 12 + inch;
      return {
        heightCmCalc: totalInches * 2.54,
        weightKgCalc: (parseFloat(weightLbs) || 0) * 0.453592,
        neckCmCalc: (parseFloat(neckIn) || 0) * 2.54,
        waistCmCalc: (parseFloat(waistIn) || 0) * 2.54,
        hipCmCalc: (parseFloat(hipIn) || 0) * 2.54,
      };
    }
    return {
      heightCmCalc: parseFloat(heightCm) || 0,
      weightKgCalc: parseFloat(weightKg) || 0,
      neckCmCalc: parseFloat(neckCm) || 0,
      waistCmCalc: parseFloat(waistCm) || 0,
      hipCmCalc: parseFloat(hipCm) || 0,
    };
  }, [unitSystem, heightFt, heightIn, weightLbs, neckIn, waistIn, hipIn, heightCm, weightKg, neckCm, waistCm, hipCm]);
  
  const parsedAge = parseInt(age, 10) || 0;
  
  const bmi = useMemo(() => {
    if (heightCmCalc <= 0 || weightKgCalc <= 0) return null;
    const heightInMeters = heightCmCalc / 100;
    return weightKgCalc / (heightInMeters * heightInMeters);
  }, [heightCmCalc, weightKgCalc]);

  const bodyFat = useMemo(() => {
      if (heightCmCalc <= 0 || neckCmCalc <= 0 || waistCmCalc <= 0) return null;
      if (gender === 'female' && hipCmCalc <= 0) return null;
      
      try {
          if (gender === 'male') {
              return 495 / (1.0324 - 0.19077 * Math.log10(waistCmCalc - neckCmCalc) + 0.15456 * Math.log10(heightCmCalc)) - 450;
          } else {
              return 495 / (1.29579 - 0.35004 * Math.log10(waistCmCalc + hipCmCalc - neckCmCalc) + 0.22100 * Math.log10(heightCmCalc)) - 450;
          }
      } catch (e) {
          return null; // Avoid errors for invalid log inputs (e.g., waist <= neck)
      }
  }, [gender, heightCmCalc, neckCmCalc, waistCmCalc, hipCmCalc]);

  const bmr = useMemo(() => {
    if (weightKgCalc <= 0 || heightCmCalc <= 0 || parsedAge <= 0) return null;
    // Mifflin-St Jeor Equation
    if (gender === 'male') {
      return Math.round((10 * weightKgCalc) + (6.25 * heightCmCalc) - (5 * parsedAge) + 5);
    }
    return Math.round((10 * weightKgCalc) + (6.25 * heightCmCalc) - (5 * parsedAge) - 161);
  }, [weightKgCalc, heightCmCalc, parsedAge, gender]);

  const tdee = useMemo(() => {
    if (!bmr) return null;
    return Math.round(bmr * activityLevels[activityLevel].multiplier);
  }, [bmr, activityLevel]);

  const waterIntake = useMemo(() => {
      if (weightKgCalc <= 0) return null;
      const baseOz = (weightKgCalc * 2.20462) * 0.67;
      const activityOz = { sedentary: 0, light: 12, moderate: 24, very: 36, extra: 48 }[activityLevel];
      const totalOz = baseOz + activityOz;
      return {
          oz: Math.round(totalOz),
          cups: Math.round(totalOz / 8),
          liters: (totalOz * 0.0295735).toFixed(1),
      };
  }, [weightKgCalc, activityLevel]);
  
  const macros = useMemo(() => {
      const targetCalories = (tdee || 0) + macroGoals[macroGoal].calorieMod;
      const diet = macroDiets[macroDiet];
      if (targetCalories <= 0) return null;

      return {
          calories: targetCalories,
          protein: Math.round((targetCalories * diet.p) / 4),
          carbs: Math.round((targetCalories * diet.c) / 4),
          fat: Math.round((targetCalories * diet.f) / 9),
      };
  }, [tdee, macroGoal, macroDiet]);

  const handleActivityLevelChange = (name: string) => {
    const selectedKey = (Object.keys(activityLevels) as ActivityLevel[]).find(key => activityLevels[key].name === name);
    if (selectedKey) {
        setActivityLevel(selectedKey);
    }
  };

  const handleMacroGoalChange = (name: string) => {
    const selectedKey = (Object.keys(macroGoals) as MacroGoal[]).find(key => macroGoals[key].name === name);
    if (selectedKey) {
        setMacroGoal(selectedKey);
    }
  };

  const handleMacroDietChange = (name: string) => {
    const selectedKey = (Object.keys(macroDiets) as MacroDiet[]).find(key => macroDiets[key].name === name);
    if (selectedKey) {
        setMacroDiet(selectedKey);
    }
  };

  const InputWithUnit: React.FC<{
      value: string;
      onChange: (val: string) => void;
      unit: string;
      min?: number;
      max?: number;
  }> = ({ value, onChange, unit, min, max }) => (
      <div className="relative w-full">
          <CustomNumberInput value={value} onChange={onChange} min={min} max={max} />
          <span className="absolute right-11 top-1/2 -translate-y-1/2 text-sm text-stone-400 pointer-events-none">{unit}</span>
      </div>
  );

  const renderContent = () => {
    return (
        <div className="p-1">
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-4">
                {/* --- SHARED INPUTS --- */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">Age</label>
                        <CustomNumberInput value={age} onChange={setAge} min={1} max={120} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">Gender</label>
                        <div className="flex gap-1 bg-stone-200 p-0.5 rounded-lg">
                            <button onClick={() => setGender('female')} className={`w-full py-1.5 rounded-md text-sm font-semibold ${gender === 'female' ? 'bg-white shadow-sm' : ''}`}>Female</button>
                            <button onClick={() => setGender('male')} className={`w-full py-1.5 rounded-md text-sm font-semibold ${gender === 'male' ? 'bg-white shadow-sm' : ''}`}>Male</button>
                        </div>
                    </div>
                </div>

                {unitSystem === 'imperial' ? (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">Height</label>
                            <div className="flex gap-2">
                              <InputWithUnit value={heightFt} onChange={setHeightFt} unit="ft" min={1} max={8} />
                              <InputWithUnit value={heightIn} onChange={setHeightIn} unit="in" min={0} max={11} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">Weight</label>
                            <InputWithUnit value={weightLbs} onChange={setWeightLbs} unit="lbs" min={1} max={1000}/>
                        </div>
                        {(activeTab === 'bodyfat') && <>
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1">Neck</label>
                                <InputWithUnit value={neckIn} onChange={setNeckIn} unit="in" min={1} max={50} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1">Waist</label>
                                <InputWithUnit value={waistIn} onChange={setWaistIn} unit="in" min={1} max={100} />
                            </div>
                            {gender === 'female' && <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1">Hip</label>
                                <InputWithUnit value={hipIn} onChange={setHipIn} unit="in" min={1} max={100} />
                            </div>}
                        </>}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">Height</label>
                             <InputWithUnit value={heightCm} onChange={setHeightCm} unit="cm" min={30} max={250} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">Weight</label>
                            <InputWithUnit value={weightKg} onChange={setWeightKg} unit="kg" min={1} max={500} />
                        </div>
                        {(activeTab === 'bodyfat') && <>
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1">Neck</label>
                                <InputWithUnit value={neckCm} onChange={setNeckCm} unit="cm" min={1} max={100} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1">Waist</label>
                                <InputWithUnit value={waistCm} onChange={setWaistCm} unit="cm" min={1} max={250} />
                            </div>
                            {gender === 'female' && <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1">Hip</label>
                                <InputWithUnit value={hipCm} onChange={setHipCm} unit="cm" min={1} max={250} />
                            </div>}
                        </>}
                    </div>
                )}
            </div>

            <div className="mt-6">
              {{
                'bmi': (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                        <p className="text-sm font-medium text-emerald-800">Your BMI is</p>
                        <p className="text-4xl font-bold text-emerald-600 my-1">{bmi ? bmi.toFixed(1) : '...'}</p>
                        <p className="text-sm text-stone-700">This is considered <BMICategory bmi={bmi} /></p>
                        <p className="text-xs text-stone-600 mt-2 px-2">Body Mass Index (BMI) uses your height and weight to estimate if you are in a healthy weight range.</p>
                    </div>
                ),
                'bodyfat': (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                        <p className="text-sm font-medium text-emerald-800">Estimated Body Fat</p>
                        <p className="text-4xl font-bold text-emerald-600 my-1">{bodyFat ? bodyFat.toFixed(1) + '%' : '...'}</p>
                        <p className="text-xs text-stone-600 mt-2 px-2">This formula estimates the percentage of your body that is fat, offering a more nuanced view of health than BMI.</p>
                    </div>
                ),
                'bmr': (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                        <p className="text-sm font-medium text-emerald-800">Basal Metabolic Rate (BMR)</p>
                        <p className="text-4xl font-bold text-emerald-600 my-1">{bmr || '...'}</p>
                        <p className="text-sm text-stone-700">calories / day at rest</p>
                        <p className="text-xs text-stone-600 mt-2 px-2">Your BMR is the number of calories your body needs to perform basic, life-sustaining functions at rest.</p>
                    </div>
                ),
                'tdee': (
                    <div className="space-y-4">
                        <CustomSelect
                            id="activity-level"
                            label="Activity Level"
                            options={Object.values(activityLevels).map(level => level.name)}
                            value={activityLevels[activityLevel].name}
                            onChange={handleActivityLevelChange}
                        />
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                            <p className="text-sm font-medium text-emerald-800">Total Daily Energy Expenditure (TDEE)</p>
                            <p className="text-4xl font-bold text-emerald-600 my-1">{tdee || '...'}</p>
                            <p className="text-sm text-stone-700">calories to maintain weight</p>
                            <p className="text-xs text-stone-600 mt-2 px-2">TDEE estimates the total calories you burn per day, including all your activities. It's a starting point for setting calorie goals.</p>
                        </div>
                    </div>
                ),
                'macros': (
                    <div className="space-y-4">
                        <CustomSelect
                            id="macro-goal"
                            label="Goal"
                            options={Object.values(macroGoals).map(goal => goal.name)}
                            value={macroGoals[macroGoal].name}
                            onChange={handleMacroGoalChange}
                        />
                         <CustomSelect
                            id="macro-diet"
                            label="Diet Type"
                            options={Object.values(macroDiets).map(diet => diet.name)}
                            value={macroDiets[macroDiet].name}
                            onChange={handleMacroDietChange}
                        />
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                            <p className="text-sm font-medium text-emerald-800 text-center">Your Target: <span className="font-bold">{macros?.calories || '...'} kcal</span></p>
                            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                                <div><p className="font-bold text-lg text-sky-600">{macros?.protein || '...'}g</p><p className="text-xs text-sky-800">Protein</p></div>
                                <div><p className="font-bold text-lg text-purple-600">{macros?.carbs || '...'}g</p><p className="text-xs text-purple-800">Carbs</p></div>
                                <div><p className="font-bold text-lg text-yellow-600">{macros?.fat || '...'}g</p><p className="text-xs text-yellow-800">Fat</p></div>
                            </div>
                             <p className="text-xs text-stone-600 mt-3 text-center px-2">Macronutrients are the protein, carbs, and fat that make up your calories. This breakdown helps align your diet with your goals.</p>
                        </div>
                    </div>
                ),
                'water': (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                        <p className="text-sm font-medium text-emerald-800">Daily Water Intake</p>
                        <p className="text-4xl font-bold text-emerald-600 my-1">{waterIntake ? waterIntake.liters + 'L' : '...'}</p>
                        <p className="text-sm text-stone-700">{waterIntake?.cups} cups or {waterIntake?.oz} oz</p>
                        <p className="text-xs text-stone-600 mt-2 px-2">A personalized recommendation for daily hydration based on your weight and activity level to keep you performing your best.</p>
                    </div>
                )
              }[activeTab]}
            </div>
        </div>
    )
  }

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      role="dialog" aria-modal="true" aria-labelledby="health-meter-title"
    >
      <div className="absolute inset-0 bg-black/30" onClick={onClose}></div>
      <aside className={`relative h-full w-full max-w-md bg-white/90 backdrop-blur-sm border-r border-stone-200 shadow-xl flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-4 border-b border-stone-200">
          <h2 id="health-meter-title" className="text-xl font-bold text-emerald-800 flex items-center gap-2">
            <HeartPulseIcon className="h-6 w-6"/> HealthMeter
          </h2>
          <button onClick={onClose} className="p-1 rounded-full text-stone-500 hover:bg-stone-200" aria-label="Close HealthMeter">
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-grow no-scrollbar vertical-scroll-fade">
          {/* Tabs */}
           <div className="flex items-center gap-2 mb-4">
              <p className="text-sm font-medium text-stone-500">Units:</p>
                <div className="flex items-center bg-stone-200 rounded-full p-0.5">
                    <button onClick={() => setUnitSystem('imperial')} className={`px-3 py-1 text-xs font-semibold rounded-full ${unitSystem === 'imperial' ? 'bg-white shadow' : ''}`}>Imperial</button>
                    <button onClick={() => setUnitSystem('metric')} className={`px-3 py-1 text-xs font-semibold rounded-full ${unitSystem === 'metric' ? 'bg-white shadow' : ''}`}>Metric</button>
                </div>
            </div>
          <div className="relative mb-6 horizontal-scroll-fade">
              <div className="flex space-x-2 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
                  <TabButton tab="bmi" label="BMI" activeTab={activeTab} onClick={setActiveTab} />
                  <TabButton tab="bodyfat" label="Body Fat %" activeTab={activeTab} onClick={setActiveTab} />
                  <TabButton tab="bmr" label="BMR" activeTab={activeTab} onClick={setActiveTab} />
                  <TabButton tab="tdee" label="TDEE" activeTab={activeTab} onClick={setActiveTab} />
                  <TabButton tab="macros" label="Macros" activeTab={activeTab} onClick={setActiveTab} />
                  <TabButton tab="water" label="Water" activeTab={activeTab} onClick={setActiveTab} />
              </div>
          </div>
          {renderContent()}
        </div>
      </aside>
    </div>
  );
};

export default HealthMeter;
