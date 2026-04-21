sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/f/LayoutType"
], (Controller, LayoutType) => {
    "use strict";

    return Controller.extend("my.cap.app.ui.studentsui.controller.App", {

        onInit() {
            this.oRouter = this.getOwnerComponent().getRouter();
            this.oFCL    = this.getView().byId("fcl");

            this.oRouter.attachRouteMatched(this._onRouteMatched, this);
        },

        _onRouteMatched(oEvent) {
            const sRouteName = oEvent.getParameter("name");

            switch (sRouteName) {
                case "Master":
                    this.oFCL.setLayout(LayoutType.OneColumn);
                    break;
                case "Detail":
                    this.oFCL.setLayout(LayoutType.TwoColumnsMidExpanded);
                    break;
                case "AddressDetail":
                    this.oFCL.setLayout(LayoutType.ThreeColumnsMidExpanded);
                    break;
            }
        }
    });
});