var assert = require("chai").assert;
describe("A suite is just a function", function() {
    var a;
  
    it("and so is a spec", function() {
      a = true;
  
      assert.equal(a, true);
    });
  });