/*
 * License information at https://github.com/Caltech-IPAC/firefly/blob/master/License.txt
 */
import {getAppOptions} from 'firefly/api/ApiUtil';
import {DLGeneratedDropDown} from 'firefly/ui/dynamic/DLGeneratedDropDown';
import {SIAv2SearchPanel} from 'firefly/ui/tap/SIASearchRootPanel';
import {getSIAv2ServicesByName} from 'firefly/ui/tap/SiaUtil';
import React from 'react';
import {set} from 'lodash';
import {firefly} from 'firefly/Firefly.js';
import {TapSearchPanel} from 'firefly/ui/tap/TapSearchRootPanel.jsx';
import {defaultTheme} from 'firefly/ui/ThemeSetup.js';
import {
    makeDefImageSearchActions,
    makeDefTableSearchActions, makeDefTapSearchActions, makeExternalSearchActions
} from 'firefly/ui/DefaultSearchActions.js';
import {mergeObjectOnly} from 'firefly/util/WebUtil.js';
import {makeTAPDefaultServicesByName} from 'firefly/ui/tap/TapKnownServices.js';
import {getFireflyViewerWebApiCommands} from 'firefly/api/webApiCommands/ViewerWebApiCommands.js';
import {
    makeLsstClickToAction, makeLsstTapEntry, LSST_DP02_DC2, LSST_DP03_SSO, makeLsstSiaEntry, LSST_DP02_SIAV2_DC2,
    RUBIN_PRIMARY_TAP_ID,
    RUBIN_DP03_SSO_ID, RUBIN_LIVE_OBSCORE_ID, getAlternateColorScheme, RUBIN_DP1,
    LSST_DP02_SIAV2_DC2_ID, RUBIN_DP1_SIAV2, RUBIN_DP1_SIAV2_ID, RUBIN_PRIMARY_TAP, RUBIN_DP2_SIAV2_ID,
    RUBIN_DP2_SIAV2, RUBIN_PPDB_TAP_ID, RUBIN_PPDB_TAP
} from './actions.jsx';
import {getRubinDCECollectionAttributes, makeRubinDCERegistryRequest} from './RubinInventoryConfig';
import {RubinLanding, RubinLandingAPI} from './RubinLanding.jsx';
import {ROUTER} from 'firefly/templates/router/RouteHelper';
import {alertviewer} from 'firefly/apps/alertviewer/alertviewer';
import {AlertIdPanel} from 'firefly/apps/alertviewer/AlertUploadPanel';

import APP_ICON from '../html/images/rubin-favicon-transparent-45px.png';
import './suit.css';

const DP1_AND_DP2= 'Data Preview 1 & 2';
const PPDB= 'Prompt Product Preview';

const DP0= 'Data Preview 0';
const OTHER_CAT= 'Other archive searches';
const RUBIN_DP1_IMAGES= RUBIN_DP1+'-images';
const LSST_DP02_DC2_SIAV2_IMAGES= LSST_DP02_DC2+'-siaV2images';
// const LSST_DP03_SSO_IMAGES=LSST_DP03_SSO+'-images';

/**
 * Pages are spa within a webapp.  In this case, a page can be alertviewer and a webapp is firefly(applications).
 * @type {object}
 * @prop {function} init  an init function to call after firefly completes bootstrap.
 * @prop {object[]} menu  a list of menu for this page.
 */
const pages = {
    alertviewer
};

/**
 * This entry point is customized for LSST suit.  Refer to FFEntryPoint.js for information on
 * what could be used in defaults.
 */
let props = {
    showUserInfo: true,
    appIcon: <img src={APP_ICON} style={{width:36}}/>,
    showViewsSwitch: true,
    menu: [
        // Image Data Preview 1 & 2
        {label:'Rubin HiPS Search', action: 'HiPSSearchPanel', primary: menuItemPrimary, category:DP1_AND_DP2,enabled:menuItemEnabled},
        {label: 'DP1 & DP2 Images', action: 'rubin-obscore-images-dp1dp2', primary:menuItemPrimary, category:DP1_AND_DP2,
            title: 'Search DP1 & DP2 Images',  enabled:menuItemEnabled},
        {label: 'DP1 & DP2 Catalogs', action: 'rubin-catalogs-dp1dp2', primary:menuItemPrimary, category:DP1_AND_DP2,
            title: 'Search DP1 & DP2 catalogs',  enabled:menuItemEnabled},
        {label: 'DP2 Images SIAv2', action: RUBIN_DP2_SIAV2_ID, primary:menuItemPrimary, category: DP1_AND_DP2,enabled:menuItemEnabled},
        {label: 'DP1 Images SIAv2', action: RUBIN_DP1_SIAV2_ID, primary:menuItemPrimary, category: DP1_AND_DP2,enabled:menuItemEnabled},

        // PPDB
        {label: 'Prompt Catalogs', action: 'rubin-catalogs-ppdb', primary:menuItemPrimary, category:PPDB,
            title: 'Search PPDB catalogs',  enabled:menuItemEnabled},

        // Data Preview 0
        {label: 'DP0.2 Images', action: 'rubin-obscore-images-dp0', primary:menuItemPrimary, category: DP0,enabled:menuItemEnabled},
        {label: 'DP0.2 Images SIAv2', action: 'dp02-siav2-images', primary:menuItemPrimary, category: DP0,enabled:menuItemEnabled},
        {label: 'DP0.2 Catalogs', action: 'rubin-catalogs-dp0', primary:menuItemPrimary, category: DP0,enabled:menuItemEnabled},

        {label: 'DP0.3 SSO Catalogs', action: LSST_DP03_SSO, primary:menuItemPrimary, category:DP0,
                title: 'Search DP0.3 catalogs', enabled:menuItemEnabled},

        // Other
        {label: 'Gaia TAP at ESAC', action: 'gaia-tap', primary:menuItemPrimary, category: OTHER_CAT,enabled:menuItemEnabled},

        {label: 'Multi-archive TAP', action: 'TAPSearch', category:OTHER_CAT, primary:false},
        {label: 'Multi-archive SIAv2', action: 'SIAv2Search', primary:false, category: OTHER_CAT},
        {label: 'IRSA Images', action: 'ImageSelectDropDownCmd', category: OTHER_CAT},
        {label: 'IRSA Catalogs', action: 'IrsaCatalog',  category:OTHER_CAT},
        {label: 'NED Objects', action: 'ClassicNedSearchCmd', primary: false, category:OTHER_CAT},
        {label: 'VO Cone Search', action: 'ClassicVOCatalogPanelCmd', primary: false, category: OTHER_CAT},
        {label: 'Alert Viewer', action: 'AlertViewerSearch', primary: true, category: OTHER_CAT},
        {label: 'Upload', action: 'FileUploadDropDownCmd', primary:true}
    ],
    appTitle: 'Rubin Portal',
    landingPage: <RubinLanding/>,
    fileDropEventAction: 'FileUploadDropDownCmd',
    slotProps: set({}, 'banner.slotProps.icon.style', {margin: '3px 10px 0 10px'}),


    dropdownPanels: [
        <TapSearchPanel lockService={true} lockedServiceName={RUBIN_PRIMARY_TAP} groupKey={RUBIN_DP1_IMAGES}
                        layout= {{width: '100%'}} name={RUBIN_DP1_IMAGES}/>,
        <TapSearchPanel lockService={true} lockedServiceName={RUBIN_PRIMARY_TAP}
                        groupKey='rubin-obscore-images-dp1dp2' name='rubin-obscore-images-dp1dp2'
                        lockObsCore={true}
                        obsCoreLockTitle='DP1 & DP2 Image Search via ObsTAP' layout= {{width: '100%'}}/>,

        <TapSearchPanel lockService={true} lockedServiceName={RUBIN_PRIMARY_TAP}
                        groupKey='rubin-catalogs-dp1dp2' name='rubin-catalogs-dp1dp2'
                        layout= {{width: '100%'}}/>,

        <TapSearchPanel lockService={true} lockedServiceName={RUBIN_PPDB_TAP}
                        groupKey='rubin-catalogs-ppdb' name='rubin-catalogs-ppdb'
                        layout= {{width: '100%'}}/>,

        <SIAv2SearchPanel lockService={true} lockedServiceName={RUBIN_DP2_SIAV2} groupKey={RUBIN_DP2_SIAV2_ID}
                          layout= {{width: '100%'}} lockTitle='DP2 Image Search via SIAv2' name={RUBIN_DP2_SIAV2_ID}/>,
        <SIAv2SearchPanel lockService={true} lockedServiceName={RUBIN_DP1_SIAV2} groupKey={RUBIN_DP1_SIAV2_ID}
                          layout= {{width: '100%'}} lockTitle='DP1 Image Search via SIAv2' name={RUBIN_DP1_SIAV2_ID}/>,
        <SIAv2SearchPanel lockService={true} lockedServiceName={LSST_DP02_SIAV2_DC2} groupKey='LSST_DP02_DC2_SIAV2_IMAGES'
                          layout= {{width: '100%'}} lockTitle='DP0.2 Image Search via SIAv2' name='dp02-siav2-images'/>,
        <TapSearchPanel lockService={true} lockedServiceName={RUBIN_PRIMARY_TAP}
                        groupKey='rubin-obscore-images-dp0' name='rubin-obscore-images-dp0'
                        lockObsCore={true}
                        lockedSchemaName='dp02_dc2_catalogs'
                        lockedTableName='dp02_dc2_catalogs.ObsCore'
                        obsCoreLockTitle='DP0.2 Image Search via ObsTAP' layout= {{width: '100%'}}/>,
        <TapSearchPanel lockService={true} lockedServiceName={RUBIN_PRIMARY_TAP}
                        lockedSchemaName='dp02_dc2_catalogs'
                        obsCoreLockTitle='DP0.2 Catalogs'
                        groupKey='rubin-catalogs-dp0' name='rubin-catalogs-dp0'
                        layout= {{width: '100%'}}/>,

        <TapSearchPanel lockService={true} lockedServiceName='Gaia' groupKey={'gaia-tap'}
                        obsCoreLockTitle='Gaia Tables at ESAC'
                        layout= {{width: '100%'}} name='gaia-tap'/>,
        <TapSearchPanel lockService={true} lockedServiceName={LSST_DP03_SSO} groupKey={LSST_DP03_SSO}
                        layout= {{width: '100%'}} name={LSST_DP03_SSO}/>,
        <AlertIdPanel name='AlertViewerSearch' loadInPlace={false} layout={{width: '100%'}}/>,
        <DLGeneratedDropDown {...{
            name:'RubinDataCollections',
            key:'RubinDataCollections',
            registrySearchDef:{
                makeRegistryRequest:makeRubinDCERegistryRequest,
                getCollectionAttributes: getRubinDCECollectionAttributes,
                dataServiceId: 'rubin'
            },
        }}/>
    ],
};

const alwaysEnabled= [
        'TAPSearch', 'ImageSelectDropDownCmd', 'IrsaCatalog', 'ClassicNedSearchCmd', 'ClassicVOCatalogPanelCmd',
        'SIAv2Search', 'FileUploadDropDownCmd'];

const defPrimaryMenuList= [
    'rubin-catalogs-ppdb',
    'rubin-obscore-images-dp1dp2', 'rubin-catalogs-dp1dp2',
    'RubinDataCollections', RUBIN_DP1_IMAGES, LSST_DP02_DC2_SIAV2_IMAGES, LSST_DP02_DC2,
    RUBIN_DP1,
];

const defEnabledMenuList= [
    'rubin-catalogs-ppdb',
    'rubin-obscore-images-dp1dp2', 'rubin-catalogs-dp1dp2',
    'dp02-siav2-images',
    'rubin-obscore-images-dp0', 'rubin-catalogs-dp0',
    'RubinDataCollections', 'gaia-tap',
    LSST_DP02_DC2_SIAV2_IMAGES, LSST_DP02_DC2, LSST_DP03_SSO,
    'HiPSSearchPanel', RUBIN_DP2_SIAV2_ID, RUBIN_DP1_SIAV2_ID, RUBIN_DP1
];


function menuItemEnabled(item) {
   const {rubinEnabledMenuItems:enabledList=[]}=  getAppOptions();
   if (!enabledList.length) return true;
   return [...enabledList,...alwaysEnabled].includes(item.action);
}

function menuItemPrimary(item) {
    const {rubinPrimaryMenuItems:primList=[]}=  getAppOptions();
    if (!primList.length) return true;
    return primList.includes(item.action);
}

// const LSST_TAP_LABEL= 'LSST DP0.2 DC2';

props = mergeObjectOnly(props, window.firefly?.app ?? {});

if (!props?.template) { // api mode
    props.landingPage= <RubinLandingAPI/>;
}



const tapServices=  [
    makeLsstTapEntry(RUBIN_PRIMARY_TAP_ID, RUBIN_PRIMARY_TAP, 'https://data-int.lsst.cloud/api/tap'),
    makeLsstTapEntry(RUBIN_PPDB_TAP_ID, RUBIN_PPDB_TAP, 'https://data-int.lsst.cloud/api/ppdbtap'),
    makeLsstTapEntry('RubinDp03SSO', 'LSST DP0.3 SSO', 'https://data-int.lsst.cloud/api/ssotap'),
    ...makeTAPDefaultServicesByName( ['IRSA', 'Gaia', 'CADC', 'MASTImages', 'GAVO', 'HSA', 'NED',
        'VizieR', 'Simbad', 'ExoplanetArchive'])
];

const siaServices = [
    makeLsstSiaEntry(RUBIN_DP1_SIAV2_ID, RUBIN_DP1_SIAV2, 'https://data-int.lsst.cloud/api/sia/dp1/query'),
    makeLsstSiaEntry(RUBIN_DP2_SIAV2_ID, RUBIN_DP2_SIAV2, 'https://data-int.lsst.cloud/api/sia/dp2/query'),
    makeLsstSiaEntry(LSST_DP02_SIAV2_DC2_ID, LSST_DP02_SIAV2_DC2, 'https://data-int.lsst.cloud/api/sia/dp02/query'),
    ...getSIAv2ServicesByName(['IRSA', 'CADC']),
];

const rubinDataServiceOptions= {
    targetPanelExampleRow1: ['40.07, -34.4', '106.1, -10.45', '37.83, 6.95'],
    targetPanelExampleRow2: ['53.25, -28.089 EQ_J2000', '62, -37'],
    // enableObsCoreDownload: false, //disable for the portal
    cutoutDefSizeDeg: .02,
    enableMetadataLoad: true, // loads metadata for columns to generate input field options
    filterDefinitions: [
        {
            name: 'LSSTCam',
            options: [
                {label: 'u', value : '367', title: '367nm central value'},
                {label: 'g', value : '483', title: '483nm central value'},
                {label: 'r', value : '622', title: '622nm central value'},
                {label: 'i', value : '755', title: '755nm central value'},
                {label: 'z', value : '869', title: '869nm central value'},
                {label: 'y', value : '971', title: '971nm central value'},
            ],
        },
    ],
    obsCoreCalibrationLevel: {
        tooltip: 'Calibration Level',
        helptext: '1 is raw data; 2 is PVIs; 3 includes coadds and difference images',
        level: {
            1: {title: 'For Rubin: Raw Data'},
            2: {title: 'For Rubin: PVIs'},
            3: {title: 'For Rubin: Coadds and Difference Images'},
        },
    },
    obsCoreInstrumentName: {
        tooltip: 'Name of instrument',
    },
    obsCoreSubType: {
        tooltip: 'Specific type of image or other dataset',
        helptext: '"lsst." + Butler Repo Dataset type'
    },
};



let options = {
    theme: {
        customized: () => ({
                ...defaultTheme(),
                fontFamily: {
                    display: 'Source Sans Pro, inter', // applies to `h1`–`h4`
                    body: 'Source Sans Pro, inter', // applies to `title-*` and `body-*`
                },
                DISABLED_colorSchemes: { ...getAlternateColorScheme()}
            }
        )
    },
    multiTableSearchCmdOptions: [
        {id: 'irsacat', title: 'IRSA Catalogs'},
        {id: 'vocat'},
        {id: 'nedcat'}
    ],
    MenuItemKeys: {maskOverlay: true, imageSelect:false},
    RequireWebSocketUptime : true,
    imageTabs: ['fileUpload', 'url', '2mass', 'wise', 'sdss', 'msx', 'dss', 'iras'],
    irsaCatalogFilter: 'lsstFilter',
    catalogSpatialOp: 'polygonWhenPlotExist',
    image : {
        canCreateExtractionTable: true,
    },
    coverage : { // example of using DSS and wise combination for coverage (not that anyone would want to combination)
        // Use a server that is purely internal to the RSP, pending authentication-flow changes:
        hipsSourceURL : 'https://data-int.lsst.cloud/api/hips/v2/dp1/deep_coadd/band_r',
        hipsSource360URL : 'https://data-int.lsst.cloud/api/hips/v2/dp1/deep_coadd/band_r',
        fovDegFallOver: .00001, // small number will never show an image only a HiPS
        exclusiveHiPS: true,
        imageSourceParams: { //use 2mass if the user forces an image request
            Service : 'TWOMASS',
            SurveyKey: 'asky',
            SurveyKeyBand: 'k',
            title : '2MASS K_s'
        },
    },
    charts : {
        maxRowsForScatter: 20000,
    },
    tap : {
        services: tapServices,
        defaultMaxrec: 50000
    },
    SIAv2 : {
        services: siaServices,
        defaultMaxrec: 50000
    },
    dataServiceOptions: {
        enableObsCoreDownload: true, // enable for other obscore
        preferCutout: false,
        ...rubinDataServiceOptions,
        [RUBIN_PRIMARY_TAP_ID]  : {
        },
        [RUBIN_DP03_SSO_ID]  : {
            targetPanelExampleRow1: ['62, -37', '60.4 -35.1', '4h11m59s -32d51m59s equ j2000', '239.2 -47.6 gal'],
            targetPanelExampleRow2: ['NGC 1532', '(NB: DC2 is a simulated sky, so names are not useful)'],
        },
        [LSST_DP02_SIAV2_DC2_ID]  : {
            targetPanelExampleRow1: ['62, -37', '60.4 -35.1', '4h11m59s -32d51m59s equ j2000', '239.2 -47.6 gal'],
            targetPanelExampleRow2: ['NGC 1532', '(NB: DC2 is a simulated sky, so names are not useful)'],
        },
        [RUBIN_PPDB_TAP_ID]  : {
            // targetPanelExampleRow1: ['250.0 -20.0', '148.5, 2.6'],
            // targetPanelExampleRow2: ['151.298, 2.387', '149.628, 2.694'],
            targetPanelExampleRow1: ['52.98, -28.12', '225.1, -40.1'],
            targetPanelExampleRow2: ['148.51 2.61', '320.1 -15.1'],





        },
        [RUBIN_DP1_SIAV2_ID] : {
        },
        [RUBIN_LIVE_OBSCORE_ID]  : {},
        'rubin'  : {},
        enumConfig: {
            columnNames: ['refBand', 'lsst_band'],
            order: ['u', 'g', 'r', 'i', 'z', 'y'],
            palette: {
                'u' : '#0c71ff',
                'g' : '#49be61',
                'r' : '#c61c00',
                'i' : '#ffc200',
                'z' : '#f341a2',
                'y' : '#5d0000',
            }
        }
    },
    hips: {
        readoutShowsPixel : true,
        hipsSources: 'lsst,cds',
        defHipsSources: {source: 'lsst', label: 'Rubin Featured'},
        mergedListPriority: 'lsst',
        adhocMocIncludeAdditionSources: 'lsst',
        adhocMocSource: {
            sources: [],
            label: 'Rubin Featured MOC',
        },
    },
    // workspace: {showOptions: true},
    searchActions : [
        ...makeExternalSearchActions(),
        ...makeDefTableSearchActions(),
        ...makeDefTapSearchActions(),
        ...makeDefImageSearchActions(),
        ...makeLsstClickToAction(),
    ],
    searchActionsCmdMask: [
        'tableTapUpload',
        'nedRadius', 'simbadRadius', 'gotoSimbadRadius',
        'tableNed', 'tableSimbad', 'tableSimbadGoto', 'imageFits', 'tableHiPS',
        'tapRadius', 'tapArea', 'tableTapRadius',
        'imageFits', 'HiPS', 'lsstObsCoreTap', 'lsstTruthSummaryRadius', 'lsstTruthSummaryArea',
        'lsstObsCoreTapTable', 'lsstTruthSummaryRadiusTable', 'showDatalinkTable'
    ],
    rubinEnabledMenuItems: defEnabledMenuList,
    rubinPrimaryMenuItems: defPrimaryMenuList,
    background : {
        history: {
            note: `
                Note: The jobs shown are associated with your user account and may include jobs submitted from other applications, not just this one. 
                You must be logged in to view your jobs. Only jobs created within the retention period will be displayed.
            `.trim(),
        }
    },
};

options = mergeObjectOnly(options, window.firefly?.options ?? {});

let apiCommands = getFireflyViewerWebApiCommands(
    undefined,
    [
        {desc:LSST_DP02_DC2, name:LSST_DP02_DC2},
        {desc:'DP1 Images', name:'rubin-obscore-images-dp1'},
        {desc:'DP1 Catalogs', name:'rubin-catalogs-dp1'},
        {desc:'DP0 Images', name:'rubin-obscore-images-dp0'},
        {desc:'Gaia TAP at ESAC', name:'gaia-tap'},
    ],
);
let initApp;

const {template, page} = props;

if (template === ROUTER) {
    const pageDef = pages[page];
    props = mergeObjectOnly(props, pageDef?.props);
    options = mergeObjectOnly(options, pageDef?.options);
    if (pageDef?.menu) props.menu = pageDef.menu;
    apiCommands = pageDef?.webApiCommands;
    initApp = pageDef?.init;
}

firefly.bootstrap(props, options, apiCommands).then(() => initApp?.());

