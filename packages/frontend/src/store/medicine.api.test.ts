import { describe, it, expect } from 'vitest';

import type { Medicine } from './medicine.api';
import { medicineApi } from './medicine.api';


describe('Medicine API', () => {
    it('should have correct reducerPath', () => {
        expect(medicineApi.reducerPath).toBe('medicineApi');
    });

    it('should expose RTK query helpers', () => {
        expect(medicineApi.util).toBeDefined();
    });

    it('should have getMedicines query endpoint', () => {
        const { endpoints } = medicineApi;

        expect(endpoints.getMedicines).toBeDefined();
    });

    it('should have addMedicine mutation endpoint', () => {
        const { endpoints } = medicineApi;

        expect(endpoints.addMedicine).toBeDefined();
    });

    it('should export hooks', () => {
        expect(medicineApi.useGetMedicinesQuery).toBeDefined();
        expect(medicineApi.useAddMedicineMutation).toBeDefined();
    });

    it('should have correct Medicine interface structure', () => {
        const medicine: Medicine = {
            id: 1,
            name: 'Test Medicine',
            isOTC: true
        };

        expect(medicine.id).toBe(1);
        expect(medicine.name).toBe('Test Medicine');
        expect(medicine.isOTC).toBe(true);
    });

    it('should have reducer path in store', () => {
        expect(medicineApi.reducerPath).toBeTruthy();
    });

    it('should have middleware', () => {
        expect(medicineApi.middleware).toBeDefined();
    });

    it('should have reducer', () => {
        expect(medicineApi.reducer).toBeDefined();
    });
});
