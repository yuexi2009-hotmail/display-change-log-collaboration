sap.ui.define([
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (BaseController, JSONModel, MessageToast) {
    "use strict";

    return BaseController.extend("com.sap.demo.taskmon.controller.App", {

        onInit: function () {
            var oViewModel = new JSONModel({ showNavButton: false });
            this.getView().setModel(oViewModel, "appView");
            this.getView().addStyleClass(this.getOwnerComponent().getContentDensityClass());

            this.oRouter = this.getOwnerComponent().getRouter();
            this.oRouter.attachRouteMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            var sRouteName = oEvent.getParameter("name");
            this.getView().getModel("appView").setProperty("/showNavButton", sRouteName !== "list");

            this._updateUIElements();

            this.currentRouteName = sRouteName;
            var oArgs = oEvent.getParameter("arguments");
            this.currentTaskId = oArgs.taskId;
            this.currentSubtaskId = oArgs.subtaskId;
        },

        onStateChanged: function (oEvent) {
            var bIsNavigationArrow = oEvent.getParameter("isNavigationArrow");
            var sLayout = oEvent.getParameter("layout");

            this._updateUIElements();

            if (bIsNavigationArrow) {
                var oNavParams = { layout: sLayout };
                if (this.currentTaskId) { oNavParams.taskId = this.currentTaskId; }
                if (this.currentSubtaskId) { oNavParams.subtaskId = this.currentSubtaskId; }
                this.oRouter.navTo(this.currentRouteName, oNavParams, true);
            }
        },

        _updateUIElements: function () {
            var oModel = this.getOwnerComponent().getModel();
            var oUIState = this.getOwnerComponent().getHelper().getCurrentUIState();
            oModel.setData(oUIState);
        },

        onNavBack: function () {
            this.getOwnerComponent().getRouter().navTo("list");
        },

        onHomePressed: function () {
            this.getOwnerComponent().getRouter().navTo("list");
        },

        onAvatarPress: function () {
            MessageToast.show("User profile");
        },

        onExit: function () {
            this.oRouter.detachRouteMatched(this._onRouteMatched, this);
        }
    });
});
