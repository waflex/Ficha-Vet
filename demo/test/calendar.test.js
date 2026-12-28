import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dateKey,monthCells,shiftMonth} from '../src/calendar.js';
test('calendar respects Monday-start weeks and leap years',()=>{
 const cells=monthCells(new Date(2028,1,1));
 assert.equal(cells[0],null);
 assert.equal(dateKey(cells[1]),'2028-02-01');
 assert.equal(cells.filter(Boolean).length,29);
 assert.equal(cells.length%7,0);
});
test('month navigation wraps years and date values retain local dates',()=>{
 assert.equal(dateKey(shiftMonth(new Date(2026,11,31),1)),'2027-01-01');
 assert.equal(dateKey(shiftMonth(new Date(2026,0,31),-1)),'2025-12-01');
 assert.equal(dateKey(new Date(2026,0,2)),'2026-01-02');
});
