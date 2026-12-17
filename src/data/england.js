// Each row is one ceremonial county. ! marks a city, * a single-tier district.
// @ specifies a different region for part of a county. Repeated district names
// across county rows represent a single district with two intersections.
const regions = {
  ne: ['North East', '#90b9e6', '#6db2ea'],
  nw: ['North West', '#73c9bd', '#349d92'],
  yh: ['Yorkshire and the Humber', '#b8a6df', '#9477d3'],
  em: ['East Midlands', '#f4c473', '#dda033'],
  wm: ['West Midlands', '#f2a1a1', '#e98080'],
  ee: ['East of England', '#a6cf85', '#7eb958'],
  lo: ['London', '#fa8272', '#e96152'],
  se: ['South East', '#80cbe8', '#46aed6'],
  sw: ['South West', '#f7ac78', '#ea9456'],
}
const counties = `
ne|nbl|Northumberland|*Northumberland:Alnwick,Morpeth,Berwick-upon-Tweed,Hexham,Blyth
ne|taw|Tyne and Wear|Gateshead:Gateshead;Newcastle upon Tyne:!Newcastle upon Tyne;North Tyneside:North Shields,Whitley Bay;South Tyneside:South Shields;Sunderland:!Sunderland,Washington
ne|dur|County Durham|*County Durham:!Durham,Bishop Auckland,Barnard Castle;*Darlington:Darlington;*Hartlepool:Hartlepool;*Stockton-on-Tees:Stockton-on-Tees,Billingham
nw|cum|Cumbria|*Cumberland:!Carlisle,Whitehaven,Workington,Keswick;*Westmorland and Furness:Kendal,Barrow-in-Furness,Penrith
nw|lan|Lancashire|*Blackburn with Darwen:Blackburn,Darwen;*Blackpool:Blackpool;Burnley:Burnley;Chorley:Chorley;Fylde:Lytham St Annes;Hyndburn:Accrington;Lancaster:!Lancaster,Morecambe;Pendle:Nelson,Colne;Preston:!Preston;Ribble Valley:Clitheroe;Rossendale:Rawtenstall;South Ribble:Leyland;West Lancashire:Ormskirk,Skelmersdale;Wyre:Fleetwood
nw|mer|Merseyside|Knowsley:Prescot,Kirkby;Liverpool:!Liverpool;Sefton:Southport,Bootle;St Helens:St Helens;Wirral:Birkenhead,Wallasey
nw|gmn|Greater Manchester|Bolton:Bolton;Bury:Bury;Manchester:!Manchester;Oldham:Oldham;Rochdale:Rochdale;Salford:!Salford;Stockport:Stockport;Tameside:Ashton-under-Lyne;Trafford:Sale,Altrincham;Wigan:Wigan
nw|che|Cheshire|*Cheshire East:Crewe,Macclesfield;*Cheshire West and Chester:!Chester,Northwich;*Halton:Widnes,Runcorn;*Warrington:Warrington
yh|nyo|North Yorkshire|*North Yorkshire:!Ripon,Harrogate,Scarborough,Whitby,Northallerton,Skipton,Selby;*York:!York;@ne*Middlesbrough:Middlesbrough;@ne*Redcar and Cleveland:Redcar,Guisborough;@ne*Stockton-on-Tees:Thornaby-on-Tees,Yarm
yh|ery|East Riding of Yorkshire|*East Riding of Yorkshire:Beverley,Bridlington,Goole;*Kingston upon Hull:!Kingston upon Hull
yh|wyr|West Yorkshire|Bradford:!Bradford,Keighley;Calderdale:Halifax;Kirklees:Huddersfield,Dewsbury;Leeds:!Leeds;Wakefield:!Wakefield,Pontefract
yh|syo|South Yorkshire|Barnsley:Barnsley;Doncaster:!Doncaster;Rotherham:Rotherham;Sheffield:!Sheffield
em|der|Derbyshire|Amber Valley:Ripley,Belper;Bolsover:Bolsover;Chesterfield:Chesterfield;*Derby:!Derby;Derbyshire Dales:Matlock,Bakewell;Erewash:Ilkeston,Long Eaton;High Peak:Buxton,Glossop;North East Derbyshire:Dronfield;South Derbyshire:Swadlincote
em|lei|Leicestershire|Blaby:Braunstone Town;Charnwood:Loughborough;Harborough:Market Harborough;Hinckley and Bosworth:Hinckley;*Leicester:!Leicester;Melton:Melton Mowbray;North West Leicestershire:Coalville;Oadby and Wigston:Oadby,Wigston
em|lin|Lincolnshire|Boston:Boston;East Lindsey:Skegness,Louth;Lincoln:!Lincoln;North Kesteven:Sleaford;South Holland:Spalding;South Kesteven:Grantham,Stamford;West Lindsey:Gainsborough;@yh*North East Lincolnshire:Grimsby,Cleethorpes;@yh*North Lincolnshire:Scunthorpe
em|nha|Northamptonshire|*North Northamptonshire:Kettering,Corby,Wellingborough;*West Northamptonshire:Northampton,Daventry
em|not|Nottinghamshire|Ashfield:Sutton-in-Ashfield;Bassetlaw:Worksop,Retford;Broxtowe:Beeston;Gedling:Arnold;Mansfield:Mansfield;Newark and Sherwood:Newark-on-Trent,Southwell;*Nottingham:!Nottingham;Rushcliffe:West Bridgford
em|rut|Rutland|*Rutland:Oakham,Uppingham
wm|hef|Herefordshire|*Herefordshire:!Hereford,Ross-on-Wye,Leominster
wm|shr|Shropshire|*Shropshire:Shrewsbury,Ludlow,Oswestry;*Telford and Wrekin:Telford,Newport
wm|sta|Staffordshire|Cannock Chase:Cannock;East Staffordshire:Burton upon Trent;Lichfield:!Lichfield;Newcastle-under-Lyme:Newcastle-under-Lyme;South Staffordshire:Penkridge;Stafford:Stafford;Staffordshire Moorlands:Leek;*Stoke-on-Trent:!Stoke-on-Trent;Tamworth:Tamworth
wm|war|Warwickshire|North Warwickshire:Atherstone;Nuneaton and Bedworth:Nuneaton,Bedworth;Rugby:Rugby;Stratford-on-Avon:Stratford-upon-Avon;Warwick:Warwick,Royal Leamington Spa
wm|wmd|West Midlands|Birmingham:!Birmingham;Coventry:!Coventry;Dudley:Dudley;Sandwell:West Bromwich;Solihull:Solihull;Walsall:Walsall;Wolverhampton:!Wolverhampton
wm|wor|Worcestershire|Bromsgrove:Bromsgrove;Malvern Hills:Great Malvern;Redditch:Redditch;Worcester:!Worcester;Wychavon:Evesham,Pershore;Wyre Forest:Kidderminster
ee|bed|Bedfordshire|*Bedford:Bedford;*Central Bedfordshire:Dunstable,Leighton Buzzard;*Luton:Luton
ee|cam|Cambridgeshire|Cambridge:!Cambridge;East Cambridgeshire:!Ely;Fenland:March,Wisbech;Huntingdonshire:Huntingdon,St Neots;*Peterborough:!Peterborough;South Cambridgeshire:Northstowe
ee|ess|Essex|Basildon:Basildon;Braintree:Braintree;Brentwood:Brentwood;Castle Point:Canvey Island;Chelmsford:!Chelmsford;Colchester:!Colchester;Epping Forest:Epping;Harlow:Harlow;Maldon:Maldon;Rochford:Rochford;*Southend-on-Sea:!Southend-on-Sea;Tendring:Clacton-on-Sea;*Thurrock:Grays;Uttlesford:Saffron Walden
ee|hrt|Hertfordshire|Broxbourne:Cheshunt;Dacorum:Hemel Hempstead;East Hertfordshire:Hertford,Bishop’s Stortford;Hertsmere:Borehamwood;North Hertfordshire:Hitchin;St Albans:!St Albans;Stevenage:Stevenage;Three Rivers:Rickmansworth;Watford:Watford;Welwyn Hatfield:Welwyn Garden City,Hatfield
ee|nor|Norfolk|Breckland:Thetford;Broadland:Aylsham;Great Yarmouth:Great Yarmouth;King’s Lynn and West Norfolk:King’s Lynn;North Norfolk:Cromer;Norwich:!Norwich;South Norfolk:Wymondham
ee|suf|Suffolk|Babergh:Sudbury;East Suffolk:Lowestoft,Felixstowe;Ipswich:Ipswich;Mid Suffolk:Stowmarket;West Suffolk:Bury St Edmunds,Newmarket
lo|lon|Greater London|Barking and Dagenham:~Barking;Barnet:~Hendon;Bexley:~Bexleyheath;Brent:~Wembley;Bromley:~Bromley;Camden:~Camden Town;Croydon:~Croydon;Ealing:~Ealing;Enfield:~Enfield Town;Greenwich:~Greenwich;Hackney:~Hackney Central;Hammersmith and Fulham:~Hammersmith;Haringey:~Wood Green;Harrow:~Harrow;Havering:~Romford;Hillingdon:~Uxbridge;Hounslow:~Hounslow;Islington:~Islington;Kensington and Chelsea:~Chelsea;Kingston upon Thames:~Kingston upon Thames;Lambeth:~Brixton;Lewisham:~Lewisham;Merton:~Wimbledon;Newham:~Stratford;Redbridge:~Ilford;Richmond upon Thames:~Richmond;Southwark:~Peckham;Sutton:~Sutton;Tower Hamlets:~Whitechapel;Waltham Forest:~Walthamstow;Wandsworth:~Wandsworth;Westminster:!Westminster
lo|lnd|City of London|City of London:!City of London,~Barbican
se|ber|Berkshire|*Bracknell Forest:Bracknell;*Reading:Reading;*Slough:Slough;*West Berkshire:Newbury;*Windsor and Maidenhead:Windsor,Maidenhead;*Wokingham:Wokingham
se|bkm|Buckinghamshire|*Buckinghamshire:Aylesbury,High Wycombe,Buckingham;*Milton Keynes:!Milton Keynes
se|esx|East Sussex|*Brighton and Hove:!Brighton and Hove;Eastbourne:Eastbourne;Hastings:Hastings;Lewes:Lewes;Rother:Bexhill-on-Sea,Rye;Wealden:Crowborough
se|ham|Hampshire|Basingstoke and Deane:Basingstoke;East Hampshire:Petersfield;Eastleigh:Eastleigh;Fareham:Fareham;Gosport:Gosport;Hart:Fleet;Havant:Havant;New Forest:Lymington;*Portsmouth:!Portsmouth;Rushmoor:Aldershot;*Southampton:!Southampton;Test Valley:Andover;Winchester:!Winchester
se|iow|Isle of Wight|*Isle of Wight:Newport,Ryde,Cowes
se|ken|Kent|Ashford:Ashford;Canterbury:!Canterbury;Dartford:Dartford;Dover:Dover;Folkestone and Hythe:Folkestone;Gravesham:Gravesend;Maidstone:Maidstone;*Medway:Chatham,Rochester,Gillingham;Sevenoaks:Sevenoaks;Swale:Sittingbourne;Thanet:Margate,Ramsgate;Tonbridge and Malling:Tonbridge;Tunbridge Wells:Royal Tunbridge Wells
se|oxf|Oxfordshire|Cherwell:Banbury;Oxford:!Oxford;South Oxfordshire:Henley-on-Thames;Vale of White Horse:Abingdon-on-Thames;West Oxfordshire:Witney
se|sry|Surrey|Elmbridge:Esher;Epsom and Ewell:Epsom;Guildford:Guildford;Mole Valley:Dorking;Reigate and Banstead:Reigate,Redhill;Runnymede:Egham;Spelthorne:Staines-upon-Thames;Surrey Heath:Camberley;Tandridge:Oxted;Waverley:Farnham;Woking:Woking
se|wsx|West Sussex|Adur:Shoreham-by-Sea;Arun:Littlehampton;Chichester:!Chichester;Crawley:Crawley;Horsham:Horsham;Mid Sussex:Haywards Heath;Worthing:Worthing
sw|brs|Bristol|*Bristol:!Bristol
sw|cor|Cornwall|*Cornwall:!Truro,Penzance,Falmouth,St Austell,Newquay;*Isles of Scilly:Hugh Town
sw|dev|Devon|East Devon:Exmouth;Exeter:!Exeter;Mid Devon:Tiverton;North Devon:Barnstaple;*Plymouth:!Plymouth;South Hams:Totnes;Teignbridge:Newton Abbot;*Torbay:Torquay,Brixham;Torridge:Bideford;West Devon:Tavistock
sw|dor|Dorset|*Bournemouth, Christchurch and Poole:Bournemouth,Christchurch,Poole;*Dorset:Dorchester,Weymouth
sw|glo|Gloucestershire|Cheltenham:Cheltenham;Cotswold:Cirencester;Forest of Dean:Coleford;Gloucester:!Gloucester;*South Gloucestershire:Yate;Stroud:Stroud;Tewkesbury:Tewkesbury
sw|som|Somerset|*Bath and North East Somerset:!Bath;*North Somerset:Weston-super-Mare;*Somerset:!Wells,Taunton,Yeovil,Bridgwater
sw|wil|Wiltshire|*Swindon:Swindon;*Wiltshire:!Salisbury,Trowbridge,Chippenham
`

export { regions, counties }
