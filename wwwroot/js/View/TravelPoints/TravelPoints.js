ns('Mitosiz.Site.TravelPoints.Index')
Mitosiz.Site.TravelPoints.Index.Controller = function () {
    var base = this;
    base.Initialize = function () {
        base.Function.clsNumberPagination();
        base.Function.clsUpdateDataClick();
        base.Control.btnSearch().click(base.Event.btnSearchClick);
        base.Control.btnClear().click(base.Event.btnClearClick);

        base.Control.btnRecalculation().click(base.Event.btnRecalculationClick);
        base.Control.btnGenerateReport().click(base.Event.btnGenerateReportClick);
        base.Control.btnUpdateModal().click(base.Event.btnUpdateModalClick);
        base.Ajax.AjaxGetTravelPointsPeriodDropDown.submit();
    };
    base.Parameters = {
        currentPage: 1,
        totalPages: 1,
        sizePagination: 10,
        travelPointsId: 0
    };
    base.Control = {
        divPagination: function () { return $('#pagination'); },
        tbodyTable: function () { return $('#tbodyTable'); },
        txtUserIdFilter: function () { return $('#txtUserIdFilter'); },
        txtNamesFilter: function () { return $('#txtNamesFilter'); },
        slcPeriodFilter: function () { return $('#slcPeriodFilter'); },
        slcProcess: function () { return $('#slcProcess'); },
        slcReports: function () { return $('#slcReports'); },
        btnSearch: function () { return $('#btnSearch'); },
        btnClear: function () { return $('#btnClear'); },
        btnRecalculation: function () { return $('#btnRecalculation'); },
        btnGenerateReport: function () { return $('#btnGenerateReport'); },
        modalUpdate: function () { return $('#modalUpdate'); },
        txtNames: function () { return $('#txtNames'); },
        txtPeriodName: function () { return $('#txtPeriodName'); },
        txtPoints: function () { return $('#txtPoints'); },
        txtExtraPoints: function () { return $('#txtExtraPoints'); },
        btnUpdateModal: function () { return $('#btnUpdateModal'); },
    };
    base.Event = {
        AjaxGetTravelPointsForAdminSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Parameters.totalPages = data.data.totalPages;
                    base.Function.FillData(data.data.travelPointsForAdmin);
                }
            }
        },
        AjaxRecalculationTravelPointsSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    $('#loading-area').fadeOut();
                    Swal.fire("Excelente !!", "Recalculo terminado !!", "success");
                    base.Function.GetTravelPointsForAdmin();
                }
            }
        },
        AjaxGetReportTravelPointsSuccess: function (data) {
            if (data) {
                $('#loading-area').fadeOut();
                window.open('https://api.yosoymitzen.com/StaticFiles/ReportTravelPoints/' + data.data);
            }
        },
        AjaxGetTravelPointsPeriodDropDownSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Control.slcPeriodFilter().empty();
                    $.each(data.data, function (key, value) {
                        base.Control.slcPeriodFilter().append($('<option>', {
                            value: value.travelPointsPeriodId,
                            text: value.periodName
                        }));
                    });
                    base.Control.slcPeriodFilter().selectpicker('refresh');
                    base.Function.GetTravelPointsForAdmin();
                }
            }
        },
        AjaxGetDetailTravelPointsByTravelPointsIdSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Parameters.travelPointsId = data.data.travelPointsId;
                    base.Control.txtNames().val(data.data.names);
                    base.Control.txtPeriodName().val(data.data.periodName);
                    base.Control.txtPoints().val(data.data.points);
                    base.Control.txtExtraPoints().val(data.data.extraPoints);
                    base.Control.modalUpdate().modal('show');
                }
                else {
                    base.Event.AjaxError();
                }
            }
        },
        AjaxUpdateExtraPointsByTravelPointsIdSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Control.modalUpdate().modal('hide');
                    Swal.fire("Excelente !!", "Puntos extra actualizados !!", "success")
                    base.Function.GetTravelPointsForAdmin();
                }
                else {
                    Swal.fire("Oops...", data.message, "error");
                }
            }
        },
        AjaxError: function () {
            Swal.fire("Oops...", "Ocurrió un error, inténtelo de nuevo.", "error");
        },
        btnUpdateModalClick: function () {
            var extraPoints = base.Control.txtExtraPoints().val().trim();
            if (!/^\d{1,6}(\.\d{1,2})?$/.test(extraPoints)) {
                Swal.fire("Oops...", "Ingrese un número de 0 a más, con punto y hasta 2 decimales", "error");
                return;
            }
            base.Ajax.AjaxUpdateExtraPointsByTravelPointsId.data = {
                travelPointsId: base.Parameters.travelPointsId,
                extraPoints: Number(extraPoints)
            };
            base.Ajax.AjaxUpdateExtraPointsByTravelPointsId.submit();
        },
        btnSearchClick: function () {
            base.Parameters.currentPage = 1;
            base.Function.GetTravelPointsForAdmin();
        },
        btnClearClick: function () {
            base.Function.ClearFilters();
            base.Parameters.currentPage = 1;
            base.Function.GetTravelPointsForAdmin();
        },
        btnRecalculationClick: function () {
            $('#loading-area').fadeIn();
            var process = base.Control.slcProcess().val();
            if (process == "1") {
                base.Ajax.AjaxRecalculationTravelPoints.data = {
                    travelPointsPeriodId: base.Control.slcPeriodFilter().val()
                };
                base.Ajax.AjaxRecalculationTravelPoints.submit();
            }
        },
        btnGenerateReportClick: function () {
            $('#loading-area').fadeIn();
            var process = base.Control.slcReports().val();
            if (process == "1") {
                base.Ajax.AjaxGetReportTravelPoints.data = {
                    travelPointsPeriodId: base.Control.slcPeriodFilter().val()
                };
                base.Ajax.AjaxGetReportTravelPoints.submit();
            }
        },
    };
    base.Ajax = {
        AjaxGetTravelPointsPeriodDropDown: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TravelPoints.Actions.GetTravelPointsPeriodDropDown,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetTravelPointsPeriodDropDownSuccess
        }),
        AjaxRecalculationTravelPoints: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TravelPoints.Actions.RecalculationTravelPoints,
            autoSubmit: false,
            onSuccess: base.Event.AjaxRecalculationTravelPointsSuccess
        }),
        AjaxGetTravelPointsForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TravelPoints.Actions.GetTravelPointsForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetTravelPointsForAdminSuccess
        }),
        AjaxGetReportTravelPoints: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TravelPoints.Actions.GetReportTravelPoints,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetReportTravelPointsSuccess
        }),
        AjaxGetDetailTravelPointsByTravelPointsId: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TravelPoints.Actions.GetDetailTravelPointsByTravelPointsId,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetDetailTravelPointsByTravelPointsIdSuccess,
            onError: base.Event.AjaxError
        }),
        AjaxUpdateExtraPointsByTravelPointsId: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TravelPoints.Actions.UpdateExtraPointsByTravelPointsId,
            autoSubmit: false,
            onSuccess: base.Event.AjaxUpdateExtraPointsByTravelPointsIdSuccess,
            onError: base.Event.AjaxError
        }),
    };
    base.Function = {
        UpdatePagination: function () {
            base.Control.divPagination().empty();
            base.Control.divPagination().append('<li class="page-item page-indicator"><a class="page-link" href="#" id="prev">«</a></li>');

            if (base.Parameters.totalPages <= 5) {
                for (var i = 1; i <= base.Parameters.totalPages; i++) {
                    base.Control.divPagination().append('<li class="page-item ' + (i === base.Parameters.currentPage ? 'active' : '') + '"><a class="page-link" href="#">' + i + '</a></li>');
                }
            } else {
                var startPage = Math.max(1, base.Parameters.currentPage - 2);
                var endPage = Math.min(base.Parameters.totalPages, base.Parameters.currentPage + 2);

                if (base.Parameters.currentPage >= base.Parameters.totalPages - 2) {
                    startPage = base.Parameters.totalPages - 4;
                }

                if (startPage > 1) {
                    base.Control.divPagination().append('<li class="page-item"><a class="page-link" href="#">1</a></li>');
                    if (startPage > 2) {
                        if (base.Parameters.currentPage != base.Parameters.totalPages) {
                            endPage--;
                        }
                        startPage++;
                        var valueHidden = startPage - 1;
                        base.Control.divPagination().append('<li class="page-item page-indicator"><a value-hidden="' + valueHidden + '" class="page-link" href="#">..</a></li>');
                    }
                }

                for (var i = startPage; i <= endPage; i++) {
                    base.Control.divPagination().append('<li class="page-item ' + (i === base.Parameters.currentPage ? 'active' : '') + '"><a class="page-link" href="#">' + i + '</a></li>');
                }

                if (endPage < base.Parameters.totalPages) {
                    if (endPage < base.Parameters.totalPages - 1) {
                        var valueHidden = endPage + 1;
                        base.Control.divPagination().append('<li class="page-item page-indicator"><a value-hidden="' + valueHidden + '" class="page-link" href="#">..</a></li>');
                    }
                    base.Control.divPagination().append('<li class="page-item"><a class="page-link" href="#">' + base.Parameters.totalPages + '</a></li>');
                }
            }

            base.Control.divPagination().append('<li class="page-item page-indicator"><a class="page-link" href="#" id="next">»</a></li>');
        },
        clsNumberPagination: function () {
            var parentElement = $(document);
            parentElement.on('click', '.page-link', function () {
                var page = $(this).text();
                if (page === '«') {
                    if (base.Parameters.currentPage > 1) {
                        base.Parameters.currentPage--;
                    }
                } else if (page === '»') {
                    if (base.Parameters.currentPage < base.Parameters.totalPages) {
                        base.Parameters.currentPage++;
                    }
                } else if (page === '..') {
                    base.Parameters.currentPage = parseInt($(this).attr('value-hidden'));
                } else {
                    base.Parameters.currentPage = parseInt(page);
                }
                base.Function.GetTravelPointsForAdmin();
            });
        },
        GetTravelPointsForAdmin: function () {
            var userId = (base.Control.txtUserIdFilter().val() == "") ? 0 : parseInt(base.Control.txtUserIdFilter().val());
            base.Ajax.AjaxGetTravelPointsForAdmin.data = {
                number: base.Parameters.currentPage,
                size: base.Parameters.sizePagination,
                userId: userId,
                travelPointsPeriodId: base.Control.slcPeriodFilter().val(),
                names: base.Control.txtNamesFilter().val()
            };
            base.Ajax.AjaxGetTravelPointsForAdmin.submit();
        },
        FillData: function (listData) {
            base.Control.tbodyTable().empty();
            listData.forEach(function (data) {
                base.Control.tbodyTable().append('<tr style="text-align: center;">' +
                    '<td>' +
                    '<div class="dropdown">' +
                    '<button type="button" class="btn btn-success light sharp" data-bs-toggle="dropdown">' +
                    '<svg width="20px" height="20px" viewBox="0 0 24 24" version="1.1">' +
                    '<g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">' +
                    '<rect x="0" y="0" width="24" height="24" /><circle fill="#000000" cx="5" cy="12" r="2" /><circle fill="#000000" cx="12" cy="12" r="2" /><circle fill="#000000" cx="19" cy="12" r="2" />' +
                    '</g>' +
                    '</svg>' +
                    '</button>' +
                    '<div class="dropdown-menu">' +
                    '<a class="dropdown-item updateData" value="' + data.travelPointsId + '" href="#">Actualizar</a>' +
                    '</div>' +
                    '</div></td>' +
                    '<td><strong>' + data.userId + '</strong></td>' +
                    '<td>' + data.names + '</td>' +
                    '<td>' + data.lastName + '</td>' +
                    '<td>' + data.points + '</td>' +
                    '<td>' + data.extraPoints + '</td>' +
                    '<td>' + data.totalPoints + '</td>' +
                    '<td>' + data.progress + '</td>' +
                    '<td style="text-align: center !important;">' + data.periodName + '</td>' +
                    '</tr>');
            });
            base.Function.UpdatePagination();
        },
        ClearFilters: function () {
            base.Control.txtUserIdFilter().val("");
            base.Control.txtNamesFilter().val("");
            base.Control.slcPeriodFilter().find('option:first').prop('selected', true);
            base.Control.slcPeriodFilter().selectpicker('refresh');
        },
        clsUpdateDataClick: function () {
            var parentElement = $(document);
            parentElement.on('click', '.updateData', function (e) {
                e.preventDefault();
                base.Ajax.AjaxGetDetailTravelPointsByTravelPointsId.data = {
                    travelPointsId: parseInt($(this).attr('value'))
                };
                base.Ajax.AjaxGetDetailTravelPointsByTravelPointsId.submit();
            });
        },
    };
}