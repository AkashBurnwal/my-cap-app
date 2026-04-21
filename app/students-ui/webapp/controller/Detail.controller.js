sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (Controller, UIComponent, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("my.cap.app.ui.studentsui.controller.Detail", {

        onInit: function () {
            // UI state model (edit mode only, no busy)
            this.getView().setModel(new JSONModel({
                editMode: false
            }), "detailView");

            // Route handling
            UIComponent.getRouterFor(this)
                .getRoute("Detail")
                .attachPatternMatched(this._onMatched, this);
        },

        _onMatched: function (evt) {
            const studentId = parseInt(evt.getParameter("arguments").student_id, 10);

            // Bind Student entity
            this.getView().bindElement({
                path: "/Students(" + studentId + ")"
            });

            // Always enter READ mode on navigation
            this.getView().getModel("detailView").setProperty("/editMode", false);
        },

        onEditStudent: function () {
            this.getView().getModel("detailView").setProperty("/editMode", true);
        },

        onCancelStudent: function () {
            // Discard UI changes
            this.getView().getModel().resetChanges();
            this.getView().getModel("detailView").setProperty("/editMode", false);
        },

        onSaveStudent: function () {
            this.getView().getModel().submitChanges({
                success: () => {
                    MessageToast.show("Student updated successfully");
                    this.getView().getModel("detailView").setProperty("/editMode", false);
                },
                error: () => {
                    MessageToast.show("Update failed");
                }
            });
        },

        onDeleteStudent: function () {
            const oCtx = this.getView().getBindingContext();

            if (!oCtx) {
                MessageToast.show("No student selected");
                return;
            }

            this.getView().getModel().remove(oCtx.getPath(), {
                success: () => {
                    MessageToast.show("Student deleted");
                    UIComponent.getRouterFor(this).navTo("Master");
                },
                error: () => {
                    MessageToast.show("Delete failed");
                }
            });
        },

        onViewAddress: function () {
            const studentId = this.getView()
                .getBindingContext()
                .getProperty("student_id");

            UIComponent.getRouterFor(this).navTo("AddressDetail", {
                student_id: studentId
            });
        },
        onNavBack: function () {
            this.getView().getModel().resetChanges();
            UIComponent.getRouterFor(this).navTo("Master");
        }

    });
});