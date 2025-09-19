import React from "../assets/react.svg";

function Header() {

    return (
        <>
            {/* Header-Box */}
            <div className="header grid grid-cols-12">
                {/* Left Header Portion */}
                <div className="header header-left col-span-6">
                    {/* Logo-Box */}
                    <div className="header header-left logo-box">
                        <img className="main-logo" src={React} />
                    </div>

                    {/* Menu-Box */}
                    {/* <div className="header header-right menu-box grid grid-4 gap-x-1">
                        <div className="file-box">
                            <p>File</p>
                        </div>
                        <div className="edit-box">
                            <p>Edit</p>
                        </div>
                        <div className="export-box">
                            <p>Export</p>
                        </div>
                        <div className="setting-box">
                            <p>Setting</p>
                        </div>
                    </div> */}
                </div>

                {/* Right Header Portion */}
                <div className="header header-right col-span-6">

                </div>
            </div>
        </>
    )
}

export default Header;