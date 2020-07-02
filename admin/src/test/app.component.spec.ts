var assert    = require("chai").assert;
describe("Calcultator tests using ASSERT interface from CHAI module: ", function() {
 describe("Check addTested Function: ", function() {
 it("Check the returned value using: assert.equal(value,'value'): ", function() {
 var result = "text";
 assert.equal(result, "text");
 });
 it("Check the returned value using: assert.typeOf(value,'value'): ", function() {
 var result = "text";
 assert.typeOf(result, "string");
 });
  it("Check the returned value using: assert.lengthOf(value,'value'): ", function() {
 var result = "text";
 assert.lengthOf(result, 4);
 });
 }); 
});