
// =====================================================
// DAY 1 – INTRODUCTION TO GOOGLE EARTH ENGINE
// JavaScript fundamentals and Earth Engine objects
// =====================================================

// 1. COMMENTS AND PRINT STATEMENTS

// Comments are notes that do not execute as code.
// print() displays information in the Earth Engine Console.

print('Hello world!');
print(42);


// 2. VARIABLES AND DATA TYPES

// Numeric variable
var the_answer = 42;
print(the_answer);

// String variable
var name = 'phia';
print(name);

var city = 'San Francisco';
print(city);

// Population variable
var population = 873965;
print(population);

print('The value for the population variable is:', population);


// 3. ARRAYS AND OBJECTS

// Array containing multiple city names
var cities = ['San Francisco', 'Los Angeles', 'New York', 'Atlanta'];
print(cities);

// Object containing related information
var cityData = {
    'city': 'San Francisco',
    'coordinates': [-122.4194, 37.7749],
    'population': 873965
};

print(cityData);


// 4. BASIC JAVASCRIPT CALCULATIONS

var a = 1;
var b = 2;

print(a + b);


// 5. EARTH ENGINE NUMBERS

// ee.Number() creates an Earth Engine number object.

var c = ee.Number(1);
var d = ee.Number(2);

var result = c.add(d);
print(result);


// 6. EARTH ENGINE LISTS

// ee.List.sequence() generates a sequence of numbers.
// Arguments: start, end, step.

var yearList = ee.List.sequence(1980, 2020, 5);

print(yearList);
