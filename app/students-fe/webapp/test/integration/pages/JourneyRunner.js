sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"my/cap/app/studentsfe/studentsfe/test/integration/pages/StudentsList",
	"my/cap/app/studentsfe/studentsfe/test/integration/pages/StudentsObjectPage",
	"my/cap/app/studentsfe/studentsfe/test/integration/pages/AddressesObjectPage"
], function (JourneyRunner, StudentsList, StudentsObjectPage, AddressesObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('my/cap/app/studentsfe/studentsfe') + '/test/flp.html#app-preview',
        pages: {
			onTheStudentsList: StudentsList,
			onTheStudentsObjectPage: StudentsObjectPage,
			onTheAddressesObjectPage: AddressesObjectPage
        },
        async: true
    });

    return runner;
});

