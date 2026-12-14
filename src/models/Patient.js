import {ValidationError} from '../errors.js';

//accepted ranges for patient input, values outside these intervals are
//treated as input errors/typos
export const LIMITS = Object.freeze({
  age: {min:0, max:120},
  temperature: {min:30, max:45}, //°C
  heartRate: {min: 20, max: 250}, //beats per minute
  oxygenSaturation: {min: 50, max:100} // %
});

//patient information is entered by the user and is immutable once entered
export class Patient {

  constructor(data){
    const errors = Patient.validate(data);
    if(errors.length > 0){
      throw new ValidationError('Invalid patient data', errors);
    }

    //
    /**
     * @param {object} data
     * @param {number} data.age
     * @param {string[]} [data.symptoms]
     * @param {object} [dadta.vitals]
     * @param {string[]} [data.history]
     */
    //
    //the use of freeze to allow expeetrs to read-only pstients data
    this.age = data.age;
    this.symptoms = Object.freeze(normalizeList(data.symptoms));
    this.vitals = Object.freeze({ ...(data.vitals ?? {})});
    this.history = Object.freeze(normalizeList(data.history));
    Object.freeze(this);
  }

  static validate(data){
    const errors = []
    if(data===null || typeof data !== 'object'){
      return ['Patient data must be an object'];
    }
    checkNumber(errors, 'age', data.age, LIMITS.age, true);

    if (data.symptoms !== undefined && !isStringList(data.symptoms)){
      errors.push('Symptoms must be a list of text values');
    }

    if (data.history !== undefined && !isStringList(data.history)){
      errors.push('history must be a list of text values');
    }

    const vitals = data.vitals ?? {};
    if(typeof vitals !== 'object'){
      errors.push('vitals must be an object');
    }else {
      checkNumber(errors, 'temperature', vitals.temperature, LIMITS.temperature, false);
      checkNumber(errors, 'heartRate', vitals.heartRate, LIMITS.heartRate, false);
      checkNumber(errors, 'oxygenSaturation', vitals.oxygenSaturation, LIMITS.oxygenSaturation, false);
    }

    const hasSymptoms = Array.isArray(data.symptoms) && data.symptoms.some((s) => String(s).trim());
    const hasVitals = typeof vitals === 'object' && ['temperature', 'heartRate', 'oxygenSaturation'].some((k) =>vitals[k] !==undefined);
    if (!hasSymptoms && !hasVitals){
      errors.push('Enter at least one symptom or one vital sign');
    }
    return errors;

  }
}

function checkNumber(errors, name, value, {min, max}, required){
  if(value === undefined || value===null || value === ''){
    if (required) errors.push(`${name} is requires`);
    return;
  }
  if (typeof value !== 'number' || Number.isNaN(value)){
    errors.push(`${name} must be a number`);
  } else if (value < min || value > max) {
    errors.push(`${name} must be between ${min} and ${max}`);
  }
}

function isStringList(value){
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

//lower case, trimmed, no empty entries and duplicates.
function normalizeList(list = []){
  return [...new Set(list.map((item) => item.trim().toLowerCase()).filter(Boolean))];
}
