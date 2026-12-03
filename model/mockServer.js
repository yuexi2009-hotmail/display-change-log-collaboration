sap.ui.define([
    "sap/ui/core/util/MockServer"
], function (MockServer) {
    "use strict";

    return {
        start: function () {
            var sModelPath = sap.ui.require.toUrl("com/sap/demo/taskmon/model");
            var oMockServer = new MockServer({ rootUri: "/mock/change-log/" });
            oMockServer.simulate(sModelPath + "/metadata.xml", {
                sMockdataBaseUrl: sModelPath + "/mockdata",
                bGenerateMissingMockData: false
            });
            var aLogs = oMockServer.getEntitySetData("ChangeLogs");
            var mLookups = {
                ObjectNames: "objectName", CollaborationIDs: "collaborationId",
                Fields: "field", Users: "changedBy", ReasonCodes: "changeReasonCode",
                OldValues: "oldValue", NewValues: "newValue"
            };
            var mLookupTypes = {
                ObjectNames: "ObjectNameValue", CollaborationIDs: "CollaborationIdValue",
                Fields: "FieldValue", Users: "UserValue", ReasonCodes: "ReasonCodeValue", Actions: "ActionValue",
                OldValues: "OldValueEntry", NewValues: "NewValueEntry"
            };
            var mFieldDescriptions = {
                "Access Level": "Visibility and access permissions", Attachment: "Linked document or attachment",
                Collaboration: "Collaboration record", Description: "Collaboration description",
                "Due Date": "Planned completion date", Owner: "Responsible owner", Participant: "Collaboration member",
                Priority: "Collaboration priority", "Reference Object": "Referenced business object",
                Status: "Collaboration status", Title: "Collaboration title"
            };
            function addMetadata(oEntry, sEntitySet) {
                oEntry.__metadata = {
                    uri: window.location.origin + oMockServer.getRootUri() + sEntitySet + "('" + encodeURIComponent(oEntry.value.replace(/'/g, "''")) + "')",
                    type: "CollaborationChangeLogs." + mLookupTypes[sEntitySet]
                };
                return oEntry;
            }
            Object.keys(mLookups).forEach(function (sEntitySet) {
                var sProperty = mLookups[sEntitySet];
                var aValues = Array.from(new Set(aLogs.map(function (oLog) { return oLog[sProperty]; })));
                oMockServer.setEntitySetData(sEntitySet, aValues.sort().map(function (sValue) {
                    var oEntry = { value: sValue };
                    var aRelatedLogs = aLogs.filter(function (oLog) { return oLog[sProperty] === sValue; });
                    var sDescriptionProperty = sEntitySet === "ObjectNames" ? "collaborationId"
                        : sEntitySet === "OldValues" || sEntitySet === "NewValues" ? "field" : "objectName";
                    oEntry.description = Array.from(new Set(aRelatedLogs.map(function (oLog) { return oLog[sDescriptionProperty]; }))).join(", ");
                    if (sEntitySet === "CollaborationIDs") {
                        oEntry.description = aLogs.find(function (oLog) { return oLog.collaborationId === sValue; }).objectName;
                    }
                    if (sEntitySet === "Fields") {
                        oEntry.description = mFieldDescriptions[sValue] || sValue;
                    }
                    if (sEntitySet === "ReasonCodes") {
                        oEntry.description = sValue.toLowerCase().replace(/(^|_)([a-z])/g, function (sMatch, sSeparator, sLetter) {
                            return (sSeparator ? " " : "") + sLetter.toUpperCase();
                        });
                    }
                    return addMetadata(oEntry, sEntitySet);
                }));
            });
            oMockServer.setEntitySetData("Actions", ["Update", "Link", "Add", "Remove", "Unlink"].map(function (sAction) {
                return addMetadata({ value: sAction }, "Actions");
            }));
            oMockServer.start();
            return oMockServer;
        }
    };
});
