sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "sap/ui/model/json/JSONModel",
    "sap/f/library",
    "sap/f/FlexibleColumnLayoutSemanticHelper"
], function (UIComponent, Device, JSONModel, fLibrary, FlexibleColumnLayoutSemanticHelper) {
    "use strict";

    var LayoutType = fLibrary.LayoutType;

    return UIComponent.extend("com.sap.demo.taskmon.Component", {
        metadata: {
            manifest: "json",
            interfaces: ["sap.ui.core.IAsyncContentCreation"]
        },

        init: function () {
            UIComponent.prototype.init.apply(this, arguments);

            var oModel = new JSONModel();
            this.setModel(oModel);

            this.oRouter = this.getRouter();
            this.oRouter.attachBeforeRouteMatched(this._onBeforeRouteMatched, this);
            this.oRouter.initialize();
        },

        _onBeforeRouteMatched: function (oEvent) {
            var oModel = this.getModel();
            var sLayout = oEvent.getParameters().arguments.layout;
            if (!sLayout) { sLayout = LayoutType.OneColumn; }
            oModel.setProperty("/layout", sLayout);
        },

        getHelper: function () {
            var oFCL = this.getRootControl().byId("fcl");
            var oSettings = {
                defaultTwoColumnLayoutType: LayoutType.TwoColumnsMidExpanded,
                defaultThreeColumnLayoutType: LayoutType.ThreeColumnsMidExpanded
            };
            return FlexibleColumnLayoutSemanticHelper.getInstanceFor(oFCL, oSettings);
        },

        getContentDensityClass: function () {
            if (this._sContentDensityClass === undefined) {
                if (document.body.classList.contains("sapUiSizeCozy") || document.body.classList.contains("sapUiSizeCompact")) {
                    this._sContentDensityClass = "";
                } else if (!Device.support.touch) {
                    this._sContentDensityClass = "sapUiSizeCompact";
                } else {
                    this._sContentDensityClass = "sapUiSizeCozy";
                }
            }
            return this._sContentDensityClass;
        }
    });
});
