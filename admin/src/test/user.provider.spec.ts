// import { ExtraProvider } from "../providers/extra/extra";

// let ExtraProvider = require('../providers/extra/extra.ts');
// let AngularFirestore = require('angularfire2/firestore');
// let FirebaseApp = require('angularfire2');
var express = require("../providers/extra/extra.ts");

// let extra: ExtraProvider = new ExtraProvider(new AngularFirestore(new FirebaseApp, true));

let asser = require("chai").assert;


describe("Calcultator tests using ASSERT interface from CHAI module: ", function() {
 describe("#", function() {
 it("Check the returned value using: assert.equal(value,'value'): ", function() {
 var result = "text";
 asser.equal(result, "text");
 });
 
  
 }); 
});