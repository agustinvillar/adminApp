import { ExtraProvider } from '../providers/extra/extra';
import { AngularFirestore } from 'angularfire2/firestore';
import { FirebaseApp } from 'angularfire2';
var assert = require("chai").assert;

describe("A suite is just a function", function() {
    let extraP = new ExtraProvider(new AngularFirestore(new FirebaseApp(),false));
    var a;
  
    it("and so is a spec", function() {
      let a = extraP.all();
  
      assert.equal(a, []);
    });
  });