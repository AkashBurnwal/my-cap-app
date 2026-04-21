sap.ui.define([
    "sap/ui/test/opaQunit",
    "./pages/JourneyRunner"
], function (opaTest, runner) {
    "use strict";

    function journey() {
        QUnit.module("First journey");

        opaTest("Start application", function (Given, When, Then) {
            Given.iStartMyApp();

            Then.onTheStudentsList.iSeeThisPage();
            Then.onTheStudentsList.onTable().iCheckColumns(5, {"student_id":{"header":"Student ID"},"name":{"header":"Name"},"stream":{"header":"Stream"},"phone":{"header":"Phone"},"house":{"header":"House"}});

        });


        opaTest("Navigate to ObjectPage", function (Given, When, Then) {
            // Note: this test will fail if the ListReport page doesn't show any data
            
            When.onTheStudentsList.onFilterBar().iExecuteSearch();
            
            Then.onTheStudentsList.onTable().iCheckRows();

            When.onTheStudentsList.onTable().iPressRow(0);
            Then.onTheStudentsObjectPage.iSeeThisPage();

        });

        opaTest("Teardown", function (Given, When, Then) { 
            // Cleanup
            Given.iTearDownMyApp();
        });
    }

    runner.run([journey]);
});