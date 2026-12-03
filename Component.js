sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/odata/v2/ODataModel",
    "./model/mockServer",
    "sap/f/library",
    "sap/f/FlexibleColumnLayoutSemanticHelper"
], function (UIComponent, Device, JSONModel, ODataModel, mockServer, fLibrary, FlexibleColumnLayoutSemanticHelper) {
    "use strict";

    var LayoutType = fLibrary.LayoutType;

    return UIComponent.extend("com.sap.demo.taskmon.Component", {
        metadata: {
            manifest: "json",
            interfaces: ["sap.ui.core.IAsyncContentCreation"]
        },

        init: function () {
            this._oChangeLogMockServer = mockServer.start();
            UIComponent.prototype.init.apply(this, arguments);

            this._oChangeLogService = new ODataModel({
                serviceUrl: this._oChangeLogMockServer.getRootUri(),
                useBatch: false,
                defaultBindingMode: "OneWay"
            });
            this.setModel(this._oChangeLogService, "changeLogService");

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

        destroy: function () {
            if (this._oChangeLogMockServer) {
                this._oChangeLogMockServer.stop();
                this._oChangeLogMockServer.destroy();
            }
            if (this._oChangeLogService) {
                this._oChangeLogService.destroy();
            }
            UIComponent.prototype.destroy.apply(this, arguments);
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
