import { add, subtract, multiply, divide } from "../utils/calculator.js";

describe("Calculator Testing", () => {

    test("addition of two numbers", () => {
        expect(add(10, 5)).toBe(15);
    });

    test("subtraction of two numbers", () => {
        expect(subtract(10, 5)).toBe(5);
    });

    test("multiplication of two numbers", () => {
        expect(multiply(10, 5)).toBe(50);
    });

    test("division of two numbers", () => {
        expect(divide(10, 5)).toBe(2);
    });

    test("division by zero", () => {
        expect(() => divide(10, 0)).toThrow("Cannot divide by zero");
    });

});
